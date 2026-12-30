from fastapi import HTTPException
from google.genai import errors

from app import llm


def q(answer=0, text="The report ------- yesterday."):
    return {"question": text, "choices": ["a", "b", "c", "d"], "answer_index": answer,
            "category": "시제", "explanation_ko": "설명"}


def test_index_and_health(client, monkeypatch):
    assert client.get("/").status_code == 200
    monkeypatch.setenv("GEMINI_API_KEY", "x")
    body = client.get("/api/health").json()
    assert body["ok"] and body["ai_ready"] and body["providers"]


def test_browser_checks_for_changed_files(client):
    """앱을 고치면 바로 적용되게, 브라우저가 파일을 쓰기 전에 매번 바뀌었는지 묻는다 (그대로면 304)"""
    for path in ("/", "/static/js/main.js"):
        assert client.get(path).headers["cache-control"] == "no-cache"
    etag = client.get("/static/js/main.js").headers["etag"]
    assert client.get("/static/js/main.js", headers={"If-None-Match": etag}).status_code == 304


def test_health_without_key(client, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    assert client.get("/api/health").json()["ai_ready"] is False


def test_word_lookup(client, fake):
    fake.on("WordInfo", {"word": "postpone", "part_of_speech": "동사", "meaning_ko": "연기하다",
                         "example_en": "We postponed it.", "example_ko": "연기했다."})
    r = client.post("/api/word", json={"word": "postponed", "context": "The meeting was postponed."})
    assert r.status_code == 200 and r.json()["word"] == "postpone"
    assert "The meeting was postponed." in fake.calls[0][1]


def test_daily_words_drops_excluded_and_duplicates(client, fake):
    w = lambda word: {"word": word, "part_of_speech": "명사", "meaning_ko": "뜻", "example_en": "e", "example_ko": "k"}
    fake.on("DailySet", {"words": [w("budget"), w("Invoice"), w("invoice"), w("refund")]})
    r = client.post("/api/daily-words", json={"count": 5, "exclude": ["budget"]})
    assert [x["word"] for x in r.json()["words"]] == ["Invoice", "refund"]


def test_rc_keeps_only_verified_answers(client, fake):
    fake.on("ToeicSet", {"passage": "should be cleared for part 5", "questions": [q(0), q(1), q(2), q(3)]})
    fake.on("Solved", {"answers": [0, 1, 2, 0]})  # 마지막 문제는 정답이 엇갈림
    body = client.post("/api/toeic", json={"part": "5", "count": 4}).json()
    assert body["verified"] is True
    assert len(body["questions"]) == 3
    assert body["passage"] == ""


def test_rc_verification_untrusted_when_mostly_disagreeing(client, fake):
    fake.on("ToeicSet", {"passage": "", "questions": [q(0), q(1), q(2), q(3)]})
    fake.on("Solved", {"answers": [3, 3, 3, 3]})
    body = client.post("/api/toeic", json={"part": "5", "count": 4}).json()
    assert body["verified"] is False and len(body["questions"]) == 4


def test_rc_drops_malformed_questions(client, fake):
    bad = q(0) | {"choices": ["only", "three", "choices"]}
    fake.on("ToeicSet", {"passage": "", "questions": [bad, q(1) | {"answer_index": 7}]})
    r = client.post("/api/toeic", json={"part": "5", "verify": False})
    assert r.status_code == 502


def test_part2_and_talk(client, fake):
    item = {"question": "Where is the meeting?", "question_ko": "회의는 어디?", "choices": ["Room 2", "At 3", "Yes"],
            "choices_ko": ["2번 방", "3시", "네"], "answer_index": 0, "category": "Where 의문문", "explanation_ko": "장소"}
    fake.on("Part2Set", {"items": [item, item | {"choices": ["a", "b"]}]})
    fake.on("Solved", {"answers": [0]})
    body = client.post("/api/lc/part2", json={"count": 2}).json()
    assert len(body["items"]) == 1 and body["verified"]

    talk = {"setting_ko": "사무실", "lines": [{"speaker": "M", "text": "Hi"}, {"speaker": "W", "text": "Hello"}],
            "script_ko": "안녕", "questions": [q(0), q(1), q(2)]}
    fake.on("TalkResponse", {"sets": [talk, talk | {"lines": []}]})
    fake.on("Solved", {"answers": [0, 1, 2]})
    body = client.post("/api/lc/talk", json={"part": "3", "sets": 2}).json()
    assert len(body["sets"]) == 1 and body["verified"]


def test_chat_streams_text(client, fake):
    r = client.post("/api/chat", json={"scenario": "cafe", "messages": [], "target_words": ["postpone"]})
    assert r.text == "Hi! What can I get you?"
    assert "postpone" in fake.calls[0][1]


def test_input_validation(client, fake):
    assert client.post("/api/correct", json={"sentence": ""}).status_code == 422
    assert client.post("/api/toeic", json={"part": "9"}).status_code == 422


def test_ai_error_is_passed_through(client, fake):
    fake.on("Correction", HTTPException(429, "한도"))
    r = client.post("/api/correct", json={"sentence": "I go school"})
    assert r.status_code == 429 and r.json()["detail"] == "한도"


def test_gemini_errors_become_korean_messages():
    e = errors.APIError(429, {"error": {"message": "quota", "status": "RESOURCE_EXHAUSTED"}})
    assert llm.to_http(e).status_code == 429
    e = errors.APIError(503, {"error": {"message": "overloaded", "status": "UNAVAILABLE"}})
    assert llm.to_http(e).status_code == 503
    assert llm.PROVIDERS["gemini"].retryable(e)


def _review(**kw):
    base = {"score": 72, "summary_ko": "좋아요", "strengths_ko": ["자연스러운 인사"],
            "fixes": [{"original": "a ice", "better": "an iced", "point_ko": "관사"}],
            "next_expressions": ["Could I get...?"], "words_used": ["hallucinated"]}
    return base | kw


def test_chat_review_recomputes_target_words(client, fake):
    fake.on("ChatReview", _review())
    r = client.post("/api/chat-review", json={
        "scenario": "cafe", "target_words": ["allocate", "budget"],
        "messages": [{"role": "assistant", "content": "Hi! What can I get you?"},
                     {"role": "user", "content": "We need to Allocate more time, a ice latte please."}]})
    assert r.status_code == 200
    body = r.json()
    assert body["words_used"] == ["allocate"]  # 모델이 말한 단어가 아니라 실제로 쓴 단어
    assert "LEARNER: We need to" in fake.calls[0][1]


def test_chat_review_requires_learner_lines(client, fake):
    r = client.post("/api/chat-review", json={"scenario": "cafe", "messages": [
        {"role": "assistant", "content": "Hi"}, {"role": "assistant", "content": "Hello?"}]})
    assert r.status_code == 422 and not fake.calls


# --- Part 1 (사진) ----------------------------------------------------------
import base64 as _b64

PHOTO = _b64.b64encode(b"\xff\xd8\xff" + b"x" * 200).decode()


def _p1(answer=2):
    return {"scene_ko": "책상", "choices": ["A", "B", "C", "D"], "choices_ko": ["가", "나", "다", "라"],
            "answer_index": answer, "category": "사물 상태", "explanation_ko": "설명",
            "key_word": "stack", "key_word_ko": "쌓다"}


def test_part1_sends_photo_and_verifies(client, fake):
    fake.on("Part1Item", _p1(2))
    fake.on("Solved", {"answers": [2]})
    r = client.post("/api/lc/part1", json={"image": PHOTO})
    assert r.status_code == 200 and r.json()["verified"] is True and r.json()["key_word"] == "stack"
    assert fake.images[0][0][1] == "image/jpeg" and fake.images[1], "생성과 검증 모두 사진을 받아야 한다"


def test_part1_rejects_when_solver_disagrees(client, fake):
    fake.on("Part1Item", _p1(2))
    fake.on("Solved", {"answers": [0]})
    assert client.post("/api/lc/part1", json={"image": PHOTO}).status_code == 502


def test_part1_bad_base64(client, fake):
    assert client.post("/api/lc/part1", json={"image": "!" * 200}).status_code == 422 and not fake.calls


# --- 주간 플랜 ----------------------------------------------------------------
def test_weekly_plan_sanitizes_tasks(client, fake):
    task = lambda **k: {"label_ko": "할 일", "kind": "rc", "part": "", "count": 0, "focus": ""} | k
    fake.on("WeeklyPlan", {
        "headline_ko": "이번 주는 시제!", "focus": [{"title_ko": "시제", "why_ko": "정답률 40%"}] * 5,
        "days": [{"day_ko": "월", "tasks": [task(part="Part 5", count=99, focus="시제"), task(kind="lc", part="9"),
                                            task(kind="words", count=10, part="5", focus="x")]}] * 9,
    })
    r = client.post("/api/weekly-plan", json={"rc_accuracy": 55, "weak": [{"name": "시제", "accuracy": 40, "total": 10}]})
    assert r.status_code == 200
    body = r.json()
    assert len(body["days"]) == 7 and body["days"][0]["day_ko"] == "1일차" and len(body["focus"]) == 3
    rc, lc, words = body["days"][0]["tasks"]
    assert (rc["part"], rc["count"], rc["focus"]) == ("5", 10, "시제")
    assert lc["part"] == "2"            # 없는 파트는 기본값으로
    assert (words["part"], words["focus"]) == ("", "")
    assert '"rc_accuracy":55' in fake.calls[0][1]


# --- 영작 -------------------------------------------------------------------
def test_writing_task_clamps_word_range(client, fake):
    fake.on("WritingTask", {"title_ko": "이메일", "prompt_en": "Reply", "prompt_ko": "답장", "tips_ko": [],
                            "min_words": 2, "max_words": 5})
    body = client.post("/api/writing-task", json={"type": "email", "words": ["allocate"]}).json()
    assert body["min_words"] == 10 and body["max_words"] == 20
    assert "allocate" in fake.calls[0][1]


def test_writing_review(client, fake):
    fake.on("WritingReview", {"score": 70, "level_ko": "B1", "summary_ko": "좋아요", "corrected": "I went.",
                              "issues": [{"original": "I go", "better": "I went", "type_ko": "시제", "explanation_ko": "과거"}] * 9,
                              "upgrades": [], "structure_ko": "구성", "model_answer": "..."})
    r = client.post("/api/writing-review", json={"text": "Yesterday I go to the office early."})
    assert r.status_code == 200 and len(r.json()["issues"]) == 6
    assert client.post("/api/writing-review", json={"text": "hi"}).status_code == 422


def test_rc_prompt_asks_for_key_word(client, fake):
    q = {"question": "x -------", "choices": list("abcd"), "answer_index": 0, "category": "어휘", "explanation_ko": "e",
         "key_word": "postpone", "key_word_ko": "연기하다"}
    fake.on("ToeicSet", {"passage": "", "questions": [q]})
    r = client.post("/api/toeic", json={"part": "5", "count": 1, "verify": False})
    assert r.json()["questions"][0]["key_word"] == "postpone" and "key_word" in fake.calls[0][1]


def test_grammar_check(client, fake):
    fake.on("GrammarCheck", {"results": [
        {"ok": False, "corrected": "She goes to work by bus.", "explanation_ko": "주어가 3인칭 단수라 goes예요."},
        {"ok": True, "corrected": "I went home.", "explanation_ko": "과거형을 잘 썼어요."}], "summary_ko": "좋아요!"})
    r = client.post("/api/grammar-check", json={"lesson": "기본 시제", "point": "3인칭 단수 -s", "items": [
        {"ko": "그녀는 버스로 출근한다.", "answer": "She go to work by bus.", "model": "She goes to work by bus."},
        {"ko": "나는 집에 갔다.", "answer": "I went home.", "model": "I went home."}]})
    assert r.status_code == 200
    assert [x["ok"] for x in r.json()["results"]] == [False, True]
    assert "She go to work" in fake.calls[-1][1] and "기본 시제" in fake.calls[-1][1]


def test_grammar_check_count_mismatch(client, fake):
    fake.on("GrammarCheck", {"results": [], "summary_ko": "?"})
    r = client.post("/api/grammar-check", json={"lesson": "x", "items": [{"ko": "가", "answer": "a"}]})
    assert r.status_code == 502


def test_grammar_passage_and_task_prompts(client, fake):
    fake.on("Passage", {"title": "t", "passage": "p"})
    client.post("/api/reading-passage", json={"grammar": "관계대명사 who/which"})
    assert "관계대명사 who/which" in fake.calls[-1][1]
    fake.on("WritingTask", {"title_ko": "t", "prompt_en": "p", "prompt_ko": "p", "tips_ko": [], "min_words": 30, "max_words": 60})
    client.post("/api/writing-task", json={"type": "free", "grammar": "현재완료"})
    assert "현재완료" in fake.calls[-1][1]


GOOD_KEY = "AQ.Ab8RN6" + "x-y_z" * 9


def test_user_key_reaches_llm_and_is_scoped(client, monkeypatch):
    from app import llm
    seen = []

    async def fake_check():
        seen.append(llm.user_key.get())

    monkeypatch.setattr(llm, "check_key", fake_check)
    assert client.post("/api/key-check", headers={"X-Gemini-Key": GOOD_KEY}).status_code == 200
    assert seen == [GOOD_KEY]
    assert llm.user_key.get() == ""  # 요청이 끝나면 남지 않는다
    assert client.post("/api/key-check").status_code == 400


def test_bad_key_format_rejected(client):
    r = client.post("/api/key-check", headers={"X-Gemini-Key": "not a key!"})
    assert r.status_code == 400 and "키" in r.json()["detail"]


def test_require_user_key_disables_server_key(client, monkeypatch):
    from app import llm
    monkeypatch.setenv("GEMINI_API_KEY", "x")
    monkeypatch.setenv("REQUIRE_USER_KEY", "1")
    assert client.get("/api/health").json()["ai_ready"] is False
    monkeypatch.delenv("REQUIRE_USER_KEY")
    assert llm.has_key() is True


def test_user_client_cache_is_bounded(monkeypatch):
    from app import llm
    monkeypatch.setattr(llm, "MAX_USER_CLIENTS", 3)
    llm._user_clients.clear()
    for i in range(5):
        llm._client_for_user(f"AQ.{i:036d}")
    assert len(llm._user_clients) == 3
    assert not any(k.startswith("AQ.") for k in llm._user_clients)  # 키 자체는 보관하지 않는다


def test_question_ask_builds_prompt(client, fake):
    fake.on("QuestionAnswer", {"reply_ko": "  'despite' 뒤에는 명사가 와요.  "})
    r = client.post("/api/question-ask", json={
        "question": "_____ the rain, the event continued.", "choices": ["Although", "Despite", "Because", "So"],
        "answer_index": 1, "picked": 0, "category": "전치사 vs 접속사", "explanation_ko": "명사 앞에는 전치사",
        "history": [{"role": "user", "text": "왜요?"}, {"role": "tutor", "text": "뒤를 보세요"}],
        "message": "Although는 왜 안 돼요?"})
    assert r.status_code == 200 and r.json()["reply_ko"] == "'despite' 뒤에는 명사가 와요."
    prompt = fake.calls[-1][1]
    assert "Official answer: (B)" in prompt and "Learner picked: (A)" in prompt
    assert "Tutor: 뒤를 보세요" in prompt and "Although는 왜 안 돼요?" in prompt


def test_question_ask_validates(client, fake):
    base = {"question": "q", "choices": ["a", "b"], "message": "왜?"}
    assert client.post("/api/question-ask", json={**base, "answer_index": 3}).status_code == 422
    assert client.post("/api/question-ask", json={**base, "answer_index": 0, "message": ""}).status_code == 422


def test_text_words_drops_words_not_in_text(client, fake):
    text = "The city council approved the budget after a lengthy debate. Residents welcomed the renovations."
    w = lambda x: {"word": x, "part_of_speech": "n", "meaning_ko": "뜻", "example_en": "e", "example_ko": "e"}
    fake.on("DailySet", {"words": [w("approve"), w("budget"), w("renovation"), w("invoice"), w("Budget"), w("debate")]})
    r = client.post("/api/text-words", json={"text": text, "count": 5, "exclude": ["debate"]})
    assert r.status_code == 200
    assert [x["word"] for x in r.json()["words"]] == ["approve", "budget", "renovation"]


def test_questions_with_repeated_choices_or_no_blank_are_dropped(client, fake):
    """작은 AI가 실제로 만든 것: 보기 네 개가 모두 update, 빈칸이 없는 문장"""
    def q(question, choices):
        return {"question": question, "choices": choices, "answer_index": 0, "category": "어휘", "explanation_ko": "설명"}
    good = q("We must ------- the plan.", ["submit", "submits", "submitted", "submitting"])
    fake.on("ToeicSet", {"passage": "", "questions": [q("They will ------- it.", ["update", "Update ", "update", "update"]),
                                                       q("The budget was approved.", ["is", "was", "were", "be"]), good]})
    r = client.post("/api/toeic", json={"part": "5", "verify": False})
    assert [x["question"] for x in r.json()["questions"]] == [good["question"]]
