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
    assert body["ok"] and body["ai_ready"] and body["models"]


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
    assert llm._retryable(e)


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
