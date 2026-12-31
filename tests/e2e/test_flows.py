"""브라우저로 주요 흐름을 끝까지 눌러 보는 e2e 테스트 (AI 응답은 tests/e2e/fake_ai.py의 가짜 응답)."""

import json
import re
from datetime import date, timedelta
from mimetypes import guess_type
from pathlib import Path

import pytest
from fastapi import Response
from playwright.sync_api import expect

from .conftest import open_app

pytestmark = pytest.mark.e2e

TODAY = date.today().isoformat()
RETURNING = {"onboarded": 1, "daily": {"count": 5, "level": "intermediate", "topic": "toeic", "sets": {}, "source": "builtin"}}


def test_first_visit_onboarding(page):
    """처음 온 사람: 안내 → 닉네임 · 목표 · 수준 → 맞춤 시작 가이드가 홈에 생긴다"""
    open_app(page, "#/home")
    expect(page).to_have_url(re.compile("#/welcome"))
    page.click("#wzStart")
    page.fill("#wzNick", "민지")
    page.click('[data-wz="next"]')
    page.click('[data-goal="grammar"]')
    page.click('[data-wz="next"]')
    page.click('[data-lv="basic"]')
    page.click('[data-wz="next"]')
    expect(page.locator(".ai-state")).to_contain_text("AI 연결됨")  # 서버 키가 있는 상태
    page.click('[data-wz="next"]')
    expect(page.locator(".wz-plan li")).to_have_count(3)
    expect(page.locator(".wz-card h1")).to_contain_text("민지님")
    page.click("text=홈으로")
    expect(page.locator(".starter")).to_be_visible()
    expect(page.locator(".starter-list li").first).to_contain_text("문법 레슨 1")
    saved = page.evaluate("JSON.parse(localStorage.getItem('englishHub.v1'))")
    assert saved["settings"]["nickname"] == "민지" and saved["settings"]["level"] == "basic"


def test_builtin_daily_words_without_ai(page, fake_ai):
    """토익 필수 단어(내장)로 카드 → 퀴즈 → 완료까지, AI를 한 번도 부르지 않는다"""
    open_app(page, "#/words/daily", RETURNING)
    before = len(fake_ai.calls)
    page.click("#dGet")
    while page.locator("#dNext").count():
        page.click("#dNext")
    # 퀴즈: 다음 문제가 뜰 때까지 기다렸다가 누른다 (틀리면 다시 나오므로 횟수를 넉넉히 준다)
    page.wait_for_selector(".answer:not([disabled])")
    for _ in range(400):
        page.wait_for_selector(".done-head, #qNext, .answer:not([disabled])")
        if page.locator(".done-head").count():
            break
        if page.locator("#qNext").count():
            page.click("#qNext")
        else:
            page.locator(".answer:not([disabled])").first.click()
            page.wait_for_function("() => !document.querySelector('.answer:not([disabled])') || document.querySelector('.done-head')")
    expect(page.locator(".done-head")).to_be_visible()
    words = page.evaluate("JSON.parse(localStorage.getItem('englishHub.v1')).words")
    assert len(words) == 5 and all(w["source"].startswith("토익 필수") for w in words)
    assert len(fake_ai.calls) == before


def test_toeic_practice_ask_and_prediction(page):
    """Part 5 문제 → 채점 → 오답 단어 저장 · 질문하기 · 예상 점수 알림"""
    recent = [{"s": "lc", "ok": i % 3 != 0, "lv": "intermediate", "t": i} for i in range(10)]
    recent += [{"s": "rc", "ok": 1, "lv": "intermediate", "t": 20 + i} for i in range(2)]
    open_app(page, "#/toeic/practice", {**RETURNING, "toeic": {"correct": 0, "total": 0, "cats": {}, "recent": recent}})
    page.click('[data-part="5"]')
    page.click("#pGen")
    expect(page.locator(".qset .q")).to_have_count(3)
    expect(page.locator(".qset-head")).to_contain_text("AI 정답 검증")
    for q in page.locator(".qset .q").all():
        q.locator(".choice").nth(1).click()  # 2번(B)만 맞는 답
    page.click(".qset .submit")
    expect(page.locator(".score-line")).to_contain_text("3문제 중 1문제 정답")
    # 채점 2.5초 뒤 예상 점수를 저장하고 알린다 (알림은 배지 알림 등과 겹칠 수 있어 저장 기록으로 확인)
    page.wait_for_function("() => Object.keys(JSON.parse(localStorage.getItem('englishHub.v1')).predHist || {}).length > 0", timeout=8000)

    page.locator(".q.is-bad .ask-open").first.click()
    page.locator(".ask-quick button").first.click()
    expect(page.locator(".ask-msg.tutor:not(.wait)")).to_contain_text("by가 와요")
    page.fill(".ask-form input", "한 줄로 정리해 주세요")
    page.press(".ask-form input", "Enter")
    expect(page.locator(".ask-msg.tutor:not(.wait)")).to_have_count(2)

    data = page.evaluate("JSON.parse(localStorage.getItem('englishHub.v1'))")
    assert data["toeic"]["total"] == 3 and len(data["wrong"]) == 2
    assert {"submit", "session"} <= {w["word"] for w in data["words"]}  # 틀린 문제 핵심 단어
    page.goto(page.base + "#/home")
    expect(page.locator(".goal-mini .pred-total")).to_have_text(re.compile(r"^\d{3}$"))


TRANSCRIPT = """0:00
[Music]
0:03
Today I want to talk about how small companies manage their budgets.
0:11
However, a simple monthly review can prevent most of these problems.
0:21
Second, compare the actual figures with your forecast.
0:33
If an expense keeps growing, ask your suppliers for a discount.
0:38
Finally, set aside a small reserve for unexpected repairs."""


def test_import_transcript_and_pick_words(page):
    """유튜브 자막 붙여 넣기 → 시간 표시 정리 · 문장 나누기 → 단어 뜻 · 문장 분석 · 외울 단어 뽑기"""
    open_app(page, "#/reading/library", {**RETURNING, "words": [
        {"word": "budget", "meaning_ko": "예산", "part_of_speech": "n", "example_en": "", "example_ko": "",
         "ease": 2.5, "interval": 0, "reps": 0, "due": 0, "added": 0}]})
    page.fill("#libText", TRANSCRIPT)
    page.click("#libAdd")
    sents = page.locator(".lib-sent p")
    expect(sents).to_have_count(5)
    expect(sents.first).to_have_text("Today I want to talk about how small companies manage their budgets.")
    expect(page.locator(".lib-text")).not_to_contain_text("0:03")
    expect(page.locator(".lib-text")).not_to_contain_text("Music")
    expect(page.locator(".lib-text .lib-w.mine")).to_have_text(["budgets"])

    page.locator(".lib-w", has_text=re.compile("^forecast$")).click()
    expect(page.locator("#wordPopup .pop-mean")).to_have_text("예측, 예상")
    page.click("#popClose")

    page.click('.lib-sent[data-i="1"] [data-an]')
    expect(page.locator('.lib-sent[data-i="1"] .lib-ko')).to_contain_text("막을 수 있습니다")

    page.click("#libPick")
    picks = page.locator(".lib-picks .kw b")
    expect(picks).to_have_text(["forecast", "expense", "supplier", "reserve"])  # 글에 없는 invoice는 빠진다
    page.click("#libAddAll")
    page.click("#libDone")
    expect(page.locator(".lib-item")).to_contain_text("단어 4개 저장")


@pytest.mark.parametrize("page", [{"width": 390, "height": 844}], indirect=True)
def test_mobile_navigation(page):
    """휴대폰 화면: 아래 탭으로 주요 화면을 오가도 오류가 없다"""
    open_app(page, "#/home", RETURNING)
    for view in ["words", "grammar", "toeic", "speaking", "reading", "records", "home"]:
        page.click(f'.nav a[data-view="{view}"]')
        expect(page.locator(f"#view-{view}")).to_have_class(re.compile(r"\bactive\b"))
        box = page.locator(f'.nav a[data-view="{view}"]').bounding_box()
        assert box["y"] > 700, "휴대폰에서는 메뉴가 화면 아래에 있어야 해요"


def word(name, **kw):
    return {"word": name, "meaning_ko": f"{name} 뜻", "part_of_speech": "n", "example_en": "", "example_ko": "",
            "ease": 2.5, "interval": 0, "reps": 0, "due": 0, "added": 0, **kw}


def stored(page):
    return page.evaluate("JSON.parse(localStorage.getItem('englishHub.v1'))")


def test_two_tabs_keep_both_changes(page):
    """탭 두 개에서 번갈아 공부해도 서로의 기록을 덮어쓰지 않는다"""
    add = "async (w) => (await import('/static/js/core/srs.js')).addWord({ word: w, meaning_ko: w })"
    open_app(page, "#/words/list", RETURNING)
    other = page.context.new_page()
    other.goto(page.base + "#/words/list")
    expect(other.locator("#listInfo")).to_contain_text("단어 0개")
    page.evaluate(add, "alpha")
    expect(other.locator("#wBody")).to_contain_text("alpha")  # 열려 있는 화면도 새로 그려진다
    other.evaluate(add, "beta")
    expect(page.locator("#wBody")).to_contain_text("beta")
    page.evaluate(add, "gamma")
    assert {w["word"] for w in stored(page)["words"]} == {"alpha", "beta", "gamma"}


def test_exam_survives_reload_and_scores_by_level(page):
    """시험 중 새로고침 → 답과 남은 시간이 그대로 → 제출하면 난이도를 보정한 점수가 한 번만 기록된다"""
    open_app(page, "#/toeic/exam", {**RETURNING, "settings": {"level": "basic"}})
    page.click('[data-start="mock"]')
    page.wait_for_selector("#tTimer")
    for q in page.locator("#examPanel .q").all():
        q.locator(".choice").first.click()
    answered = page.locator("#examPanel .choice input:checked").count()
    page.locator("#examPanel .play").first.click()  # 한 번 들었다
    end = page.evaluate("JSON.parse(localStorage.getItem('englishHub.exam')).end")
    page.reload()

    page.click("#exResume")
    expect(page.locator("#examPanel .choice input:checked")).to_have_count(answered)
    expect(page.locator("#examPanel .play").first).to_contain_text("1회 남음")
    assert page.evaluate("JSON.parse(localStorage.getItem('englishHub.exam')).end") == end
    page.click("#tSubmit")
    expect(page.locator(".result-card .big-num")).to_be_visible()
    data = stored(page)
    test = data["tests"][0]
    assert len(data["tests"]) == 1 and test["level"] == "basic"
    # 모든 문제에서 1번을 골라 1/3을 맞혔다: 보정 전에는 섹션마다 170점쯤
    assert test["lc"] < 120 and test["rc"] < 120
    assert {w["part"] for w in data["wrong"]} == {"lc2", "lc3", "lc4", "5", "6", "7"}
    page.reload()
    expect(page.locator('[data-start="mock"]')).to_be_visible()  # 끝낸 시험은 다시 안 뜬다


def test_word_edit_and_delete_undo(page):
    """단어장: 고치기(중복은 막기), 지우고 되돌리기. 복습 일정은 그대로"""
    open_app(page, "#/words/list", {**RETURNING, "words": [word("invoice", reps=3, interval=8), word("budget")]})
    page.click('[data-edit="invoice"]')
    page.fill('dialog [name="word"]', "budget")
    page.click('dialog [type="submit"]')
    expect(page.locator("dialog .dlg-error")).to_contain_text("이미 단어장에 있어요")
    page.fill('dialog [name="word"]', "invoice")
    page.fill('dialog [name="meaning_ko"]', "청구서")
    page.press('dialog [name="meaning_ko"]', "Enter")
    expect(page.locator("#wBody")).to_contain_text("청구서")
    page.click('[data-del="invoice"]')
    expect(page.locator("#wBody")).not_to_contain_text("청구서")
    page.evaluate("async () => (await import('/static/js/core/ui.js')).toast('다른 알림')")  # 되돌리기 버튼을 덮으면 안 된다
    page.click(".toast-act")
    expect(page.locator("#wBody tr").first).to_contain_text("청구서")
    w = stored(page)["words"][0]
    assert (w["word"], w["reps"], w["interval"]) == ("invoice", 3, 8)


def test_wrong_note_filter_and_graduation(page):
    """오답 노트: 파트로 거르고, 한 번 맞히면 내일로, 두 번째 맞히면 빠진다"""
    q = {"question": "It is due ------- Friday.", "choices": ["by", "until", "at", "in"], "answer_index": 0, "explanation_ko": "마감",
         "section": "rc", "passage": "", "date": 0}
    open_app(page, "#/toeic/wrong", {**RETURNING, "wrong": [
        {**q, "id": "a", "category": "전치사", "hits": 1, "next": 0}, {**q, "id": "b", "category": "전치사", "question": "It ends ------- noon."},
        {**q, "id": "c", "category": "품사", "question": "It was a ------- plan."},
        {**q, "id": "d", "category": "의문사", "section": "lc", "question": "[듣기] When?"}]})
    page.click('#wrongPart [data-v="5"]')
    expect(page.locator("#wrongSet .q")).to_have_count(3)
    page.select_option("#wrongCat", "전치사")
    expect(page.locator("#wrongSet .q")).to_have_count(2)
    for box in page.locator("#wrongSet .q").all():
        box.locator(".choice").first.click()
    page.click("#wrongSet .submit")
    expect(page.locator("#wrongSet .q").nth(0)).to_contain_text("노트에서 뺐어요")
    expect(page.locator("#wrongSet .q").nth(1)).to_contain_text("내일 한 번 더")
    page.click('#wrongSet [data-act="0"]')
    expect(page.locator(".wrong-tools")).to_contain_text("내일 다시 나올 문제 1개")
    assert [w["id"] for w in stored(page)["wrong"]] == ["b", "c", "d"]


def test_nickname_dialog_enter_saves(page):
    """닉네임 창: Enter는 저장, Esc와 취소는 그대로 두기"""
    open_app(page, "#/home", RETURNING)
    page.click("#pfNick")
    page.fill("#dlgInput", "민지")
    page.press("#dlgInput", "Enter")
    expect(page.locator("#pfNick")).to_contain_text("민지")
    for cancel in (lambda: page.keyboard.press("Escape"), lambda: page.click("dialog [data-cancel]")):
        page.click("#pfNick")
        page.fill("#dlgInput", "다른 이름")
        cancel()
        expect(page.locator("dialog")).to_be_hidden()
        assert stored(page)["settings"]["nickname"] == "민지"


def evil(name):
    """그대로 화면에 들어가면 스크립트가 실행되는 값. 어느 칸이 뚫렸는지 이름을 남긴다"""
    return f"""'"><img src=x alt={name} onerror="(window.hits ||= []).push(this.alt)">"""


def evils(*names):
    return {n: evil(n) for n in names}


def tampered(**kw):
    """글자 칸은 물론 숫자 · 날짜 · id 자리에도 스크립트를 넣은 백업"""
    task = {**evils("title_ko", "prompt_en", "prompt_ko", "min_words", "max_words"), "tips_ko": [evil("tips_ko")]}
    review = {**evils("score", "level_ko", "summary_ko", "corrected", "structure_ko", "model_answer"),
              "issues": [evils("type_ko", "original", "better", "explanation_ko")], "upgrades": [evils("basic", "better", "note_ko")]}
    test = {"date": 1, "parts": {}, **evils("type", "level", "lc", "rc", "total")}
    text = {"title": evil("title"), "text": f"A short text. {evil('text')}", "date": 1, "pos": 0, "picked": evil("picked")}
    plan_day = {"day_ko": evil("day_ko"), "tasks": [{"kind": "rc", "label_ko": evil("label_ko")}]}
    return {
        "onboarded": 1, "xp": evil("xp"),
        "words": [word(evil("word"), **evils("meaning_ko", "part_of_speech", "example_en", "example_ko", "source"))],
        "days": {TODAY: {"rc_ok": 1, "lc_ok": 1, **evils("rc_total", "lc_total")}},
        "game": {**evils("speedBest", "bestCombo", "bossWins"), "bossFights": 2},
        "goal": evils("target", "date"), "tests": [test, test],
        "toeic": {"correct": 1, "total": evil("toeic.total"), "cats": {evil("cat"): {"correct": 1, "total": evil("cat.total")}}},
        "daily": {"count": evil("count"), "level": "basic", "topic": "toeic", "source": "builtin",
                  "sets": {"2026-01-01": {"done": True, "words": {"length": evil("set.length")}}}},
        "settings": {"rate": evil("rate"), "nickname": evil("nickname"), "remind": {"on": False, "time": evil("remind.time"), "last": ""},
                     "plan": evils("rc", "lc", "speaking")},
        "grammar": {"sentence": {"quiz": evil("quiz"), "done": "2026-01-01", "last": 1}},
        "wrong": [{**evils("id", "question", "category", "section", "part", "passage", "explanation_ko"), "choices": [evil("choice")] * 2, "answer_index": 0}],
        "chats": [{"id": "c", "date": 1, "label": evil("label"), "messages": [{"role": "user", "content": evil("content")}],
                   "fixes": [{"original": evil("content"), **evils("corrected", "explanation_ko")}], "review": review}],
        "expressions": [{**evils("id", "original", "corrected", "explanation_ko", "scene"), "alternatives": [evil("alternative")], "date": 1}],
        # 둘 다 글자면 숫자가 아니라 글자 순서로 비교돼서 "6" >= "5…"가 통한다
        "pron": {"think": {"ok": "5" + evil("pron.ok"), "miss": "6", "last": 1}},
        "library": [{"id": "t", **text}, {**text, "id": evil("library.id")}],
        "writings": [{"id": "w", "date": 1, "type": "email", "task": task, "text": evil("text"), "review": review}],
        "writeDraft": {"type": "email", "task": task, "text": ""},
        "plan": {"start": TODAY, "done": {}, "headline_ko": evil("headline_ko"), "focus": [evils("title_ko", "why_ko")], "days": [plan_day] * 7},
        **kw}


def pick_backup(page, data):
    page.set_input_files("#importFile", {"name": "backup.json", "mimeType": "application/json", "buffer": json.dumps(data).encode()})


def store_backup(page, data):
    """손댄 백업이 이미 저장된 상태. 불러올 때의 형식 검사를 빠져나간 값이 있어도 화면이 스스로 막아야 한다"""
    page.evaluate("d => localStorage.setItem('englishHub.v1', d)", json.dumps(data))
    page.reload()


def test_short_plan_does_not_break_home(page):
    """AI가 7일보다 짧은 플랜을 주기도 한다. 플랜이 끝난 뒤에도 홈이 열려야 한다"""
    days = [{"day_ko": f"{n}일차", "tasks": [{"kind": "words", "label_ko": "단어"}]} for n in (1, 2, 3)]
    start = (date.today() - timedelta(days=4)).isoformat()
    open_app(page, "#/home", {**RETURNING, "plan": {"start": start, "done": {}, "headline_ko": "계획", "focus": [], "days": days}})
    expect(page.locator("#view-home .card").first).to_be_visible()


def test_import_backup_replaces_records(page):
    """정상 백업은 불러오면 그대로 살아난다"""
    open_app(page, "#/settings", RETURNING)
    pick_backup(page, {"app": "english-hub", "version": 3, "data": {**RETURNING, "xp": 70, "words": [word("alpha")], "days": {}}})
    with page.expect_navigation():
        page.click("#dlgOk")
    expect(page.locator("#profile")).to_contain_text("70/100 XP")
    assert [w["word"] for w in stored(page)["words"]] == ["alpha"]


@pytest.mark.parametrize("change", [{"xp": 1e308}, {"settings": {"nickname": 5}}, {"toeic": "x"}, {"days": None}], ids=["xp", "nickname", "toeic", "days"])
def test_broken_backup_keeps_records(page, change):
    """앱을 못 쓰게 만드는 백업은 묻기 전에 막고, 지금 기록은 그대로 둔다"""
    open_app(page, "#/settings", {**RETURNING, "words": [word("alpha")]})
    pick_backup(page, {**RETURNING, "words": [], "days": {}, **change})
    expect(page.locator("#toast")).to_contain_text("지금 기록은 그대로예요")
    expect(page.locator("dialog")).to_be_hidden()
    assert [w["word"] for w in stored(page)["words"]] == ["alpha"]


# 저장된 기록이 보이는 화면과, 거기서 차례로 누를 것 (눌러야 나오는 상태)
SCREENS = [
    ("home",), ("words/daily",), ("words/review",), ("words/list", "[data-edit]"), ("words/themes",), ("words/speed",),
    ("grammar",), ("grammar/sentence",), ("toeic/practice",), ("toeic/exam", "#goalEdit"), ("toeic/wrong", ".choice", ".submit"),
    ("speaking/logs", "summary"), ("speaking/notes",), ("speaking/pron",),
    ("reading/library", "[data-del]"), ("reading/library", "[data-open]"), ("reading/write", "#wHistory summary"), ("records",), ("settings",),
    ("welcome", "#wzStart", *['[data-wz="next"]'] * 4, ".wz-hero.done"),
]


def marks(page):
    """백업의 값이 글자가 아니라 태그나 스타일로 들어간 칸 (찾은 것은 지워서 다음 화면에서 또 세지 않는다)"""
    return page.evaluate("[...document.querySelectorAll('img[src=x], [style*=onerror]')].map((el) => { el.remove(); return el.alt || 'style'; })")


def injected(page, screens):
    """화면을 돌며 뚫린 칸과 실행된 스크립트를 모은다"""
    found = set()
    for path, *clicks in screens:
        page.evaluate("p => { document.querySelector('#dialog').close(); location.hash = `#/${p}`; }", path)
        expect(page.locator(f"#view-{path.split('/')[0]}")).to_have_class(re.compile(r"\bactive\b"))
        for sel in clicks:
            page.locator(f".view.active {sel}").first.click()
        found |= {f"{path}: {name}" for name in marks(page)}
    return sorted(found | {f"실행됨: {name}" for name in page.evaluate("window.hits || []")})


def test_tampered_backup_cannot_run_scripts(page):
    """남이 손댄 백업이 저장돼 있어도 그 안의 스크립트가 어느 화면에서도 실행되지 않는다"""
    open_app(page, "#/settings", RETURNING)
    store_backup(page, tampered())
    assert injected(page, SCREENS) == []


@pytest.mark.parametrize("day", [
    {"stage": "learn", "i": 0, "words": {"0": word("alpha"), "length": evil("words.length")}},
    {"stage": "learn", "i": evil("i"), "words": {evil("i"): word("alpha"), "length": 2}},
    {"stage": "done", "done": True, "i": 0, "words": [word("alpha")]},
], ids=["length", "index", "done"])
def test_tampered_daily_set_cannot_run_scripts(page, day):
    """외우는 중이거나 다 외운 오늘의 단어 세트에 손댄 값이 있어도 마찬가지"""
    open_app(page, "#/words/daily", {**RETURNING, "daily": {**RETURNING["daily"], "count": evil("count"), "sets": {TODAY: day}}})
    expect(page.locator("#dailyBox .stepper")).to_be_visible()
    assert injected(page, [("words/daily",)]) == []


def test_tampered_backup_cannot_reach_other_tab(page):
    """열려 있던 다른 탭이 손댄 백업을 받아 와도 스크립트가 실행되지 않는다"""
    open_app(page, "#/settings", RETURNING)
    other = page.context.new_page()
    other.goto(page.base + "#/home")
    # 모든 객체가 물려받는 자리에 끼어들면, 화면 조각이 비워 둔 옵션(head)에 값이 들어간다
    store_backup(page, {**RETURNING, "words": [], "days": {}, "wrong": tampered()["wrong"], "__proto__": {"head": evil("__proto__")}})
    other.wait_for_function("async () => (await import('/static/js/core/store.js')).db.wrong.length === 1")
    assert injected(other, [("toeic/wrong",)]) == []


def test_tampered_backup_cannot_run_from_open_screen(page):
    """다른 탭에 띄워 둔 화면은 그대로인데 버튼은 새로 받아 온 값을 읽는다. 눌러도 실행되지 않아야 한다"""
    open_app(page, "#/settings", {**RETURNING, "wrong": [{"id": "w", "question": "Q", "choices": ["a", "b"], "answer_index": 0, "category": "품사"}]})
    other = page.context.new_page()
    other.goto(page.base + "#/toeic/wrong")
    expect(other.locator("#wrongClear")).to_be_visible()
    store_backup(page, {**RETURNING, "words": [], "days": {}, "wrong": {"length": evil("wrong.length")}})
    other.wait_for_function("async () => typeof (await import('/static/js/core/store.js')).db.wrong.length === 'string'")
    other.click("#wrongClear")
    expect(other.locator("#dlgOk")).to_be_visible()
    assert marks(other) == []


SCREEN_ONLY = {"reveal": evil("reveal"), "photo": "/evil-photo.png", "audio": evil("audio"), "textless": True}


@pytest.mark.parametrize("part, extra", [("5", {"reveal": evil("reveal")}), ("5", SCREEN_ONLY), ("lc3", SCREEN_ONLY), ("lc1", SCREEN_ONLY)], ids=["reveal", "rc", "lc3", "lc1"])
def test_tampered_wrong_note_cannot_run_when_graded(page, part, extra):
    """오답에 화면용 값(채점 뒤 대본 · 사진 · 재생 버튼)이 끼어 있어도 무시하고, 채점까지 그대로 된다"""
    w = {"id": "w", "part": part, "section": "lc" if part.startswith("lc") else "rc", "question": "Q", "passage": "W: Hello." if part == "lc3" else "",
         "choices": ["a", "b", "c", "d"], "answer_index": 0, "category": "품사", **extra}
    open_app(page, "#/settings", RETURNING)
    store_backup(page, {**RETURNING, "wrong": [w]})
    page.goto(page.base + "#/toeic/wrong")
    page.reload()
    expect(page.locator("#wrongSet .ctext")).to_have_count(4)
    expect(page.locator("#wrongSet .p1-photo")).to_have_count(0)
    page.locator("#wrongSet .choice").first.click()
    page.click("#wrongSet .submit")
    expect(page.locator("#wrongSet .explain").first).to_be_visible()
    page.wait_for_timeout(200)
    assert marks(page) == []


@pytest.fixture()
def changed(monkeypatch):
    """캐시 규칙 없이 옛 파일을 보내는 서버. 돌려준 목록에 내용을 더하면 그 뒤로는 바뀐 파일을 보낸다"""
    added = []

    def without_cache_rule(self, path, *args):  # 오래된 파일을 캐시 규칙 없이 받으면, 브라우저는 한동안 묻지 않고 그대로 쓴다
        return Response(Path(path).read_bytes() + b"".join(added), media_type=guess_type(path)[0],
                        headers={"Last-Modified": "Mon, 01 Jan 2024 00:00:00 GMT"})

    monkeypatch.setattr("app.main.AppFiles.file_response", without_cache_rule)
    return added


def test_new_service_worker_skips_browser_cache(browser, base_url, changed):
    """서비스 워커를 설치할 때 담아 두는 기본 파일도 브라우저 캐시의 옛 파일이 아니라 새 파일이어야 한다"""
    with browser.new_context() as ctx:
        pg = ctx.new_page()
        pg.goto(base_url + "/api/health")  # 서비스 워커가 없는 화면에서 옛 파일을 브라우저 캐시에 남긴다
        pg.evaluate("fetch('/static/js/main.js').then((r) => r.text())")
        changed.append(b"// changed")
        pg.goto(base_url)
        pg.wait_for_function("navigator.serviceWorker.controller")
        assert pg.evaluate("caches.match('/static/js/main.js').then((r) => r.text())").endswith("// changed")


def test_changed_files_replace_browser_cache(browser, base_url, changed):
    """앱을 고치면, 브라우저 캐시에 옛 파일이 남아 있어도 서비스 워커가 새 파일을 받아 온다"""
    with browser.new_context() as ctx:
        pg = ctx.new_page()
        pg.goto(base_url)
        pg.wait_for_function("navigator.serviceWorker.controller")
        load = "fetch('/static/js/main.js').then((r) => r.text())"
        pg.evaluate(load)
        changed.append(b"// changed")
        assert pg.evaluate(load).endswith("// changed")


def test_save_failure_is_visible(page):
    """저장 공간이 부족하면 '저장했어요' 대신 경고를 보여 주고, 다시 저장되면 사라진다"""
    open_app(page, "#/words/list", RETURNING)
    add = "async (w) => (await import('/static/js/core/srs.js')).addWord({ word: w, meaning_ko: w })"
    page.evaluate("() => { window._set = Storage.prototype.setItem; Storage.prototype.setItem = () => { throw new Error('full'); }; }")
    page.evaluate(add, "alpha")
    expect(page.locator("#toast")).to_contain_text("저장하지 못했어요")
    expect(page.locator("#saveBanner")).to_be_visible()
    page.evaluate("() => { Storage.prototype.setItem = window._set; }")
    page.evaluate(add, "beta")
    expect(page.locator("#saveBanner")).to_be_hidden()
    assert len(stored(page)["words"]) == 2


def test_public_site_does_not_mention_local_server(page):
    """사이트 주소(https)로 연 사람에게는 start.bat이나 같은 와이파이 이야기를 하지 않는다"""
    site, down = "https://hub.test", []

    def serve(route):
        if down and "/api/" in route.request.url:
            return route.abort()
        route.fulfill(response=route.fetch(url=page.base.rstrip("/") + route.request.url.removeprefix(site)))

    page.route(f"{site}/**", serve)
    page.goto(f"{site}/api/health")
    page.evaluate("d => localStorage.setItem('englishHub.v1', JSON.stringify(d))", RETURNING)
    page.goto(f"{site}/#/settings")
    page.click(".howto summary")
    expect(page.locator(".howto")).to_contain_text(site)
    assert "bat" not in page.locator("#view-settings").inner_text()
    down.append(True)
    page.reload()
    expect(page.locator("#aiBanner")).to_contain_text("1분쯤")
    expect(page.locator("#aiConnect")).to_contain_text("1분쯤")
    assert "start.bat" not in page.locator("body").inner_text()


NO_KEY = '{"ok": true, "ai_ready": false, "user_key": true, "providers": %s}'
PROVIDERS = [{"id": "gemini", "label": "Gemini", "models": []},
             {"id": "claude", "label": "Claude", "models": [{"id": "claude-opus-5-6", "label": "Opus 5.6"}, {"id": "claude-haiku-5-5", "label": "Haiku 5.5"}]},
             {"id": "openai", "label": "ChatGPT", "models": [{"id": "gpt-6.2-sol", "label": "Sol"}]}]


def without_server_key(page):
    """공개 사이트처럼 서버 키가 없는 상태"""
    page.route("**/api/health", lambda r: r.fulfill(content_type="application/json", body=NO_KEY % json.dumps(PROVIDERS)))


def test_part5_bank_works_without_a_key(page, fake_ai):
    """키가 없어도 홈에서 바로 Part 5를 풀고, 채점·오답 노트·단어 저장까지 된다. AI는 부르지 않는다"""
    without_server_key(page)
    before = len(fake_ai.calls)
    open_app(page, "#/home", {**RETURNING, "days": {TODAY: {f"p_{p}": 1 for p in ("5", "6", "7", "7m")}}})  # 오늘 차례인 파트는 이미 풀었다
    page.click("text=Part 5 단문 빈칸")
    expect(page.locator(".qset .q").first).to_be_visible()
    expect(page.locator(".qset-head")).to_contain_text("문제 은행")
    n = page.locator(".qset .q").count()
    for q in page.locator(".qset .q").all():
        q.locator(".choice").first.click()
    page.click(".qset .submit")
    expect(page.locator(".score-line")).to_contain_text(f"{n}문제 중")
    data = page.evaluate("JSON.parse(localStorage.getItem('englishHub.v1'))")
    assert data["toeic"]["total"] == n and len(data["bankSeen"]) == n
    assert len(data["wrong"]) == n - data["toeic"]["correct"]
    first = page.locator(".qset .q-text").all_inner_texts()
    page.click(".qset-foot >> text=새 문제")
    expect(page.locator(".qset .submit")).to_be_visible()
    assert not set(first) & set(page.locator(".qset .q-text").all_inner_texts())  # 푼 문제는 바로 다시 나오지 않는다
    assert len(fake_ai.calls) == before


@pytest.mark.parametrize("page", [{"width": 320, "height": 700}], indirect=True)
def test_blank_does_not_break_across_lines(page):
    """휴대폰에서도 빈칸(-------)이 줄 끝에서 둘로 쪼개지지 않는다"""
    without_server_key(page)
    open_app(page, "#/toeic/practice", RETURNING)
    page.click('#pCount [data-v="10"]')
    page.click("#pGen")
    expect(page.locator(".qset .blank")).to_have_count(10)
    assert page.evaluate("[...document.querySelectorAll('.qset .blank')].every((b) => b.getClientRects().length === 1)")


def test_boss_uses_the_bank_without_a_key(page, fake_ai):
    without_server_key(page)
    before = len(fake_ai.calls)
    open_app(page, "#/toeic/practice", RETURNING)
    page.click("#bossStart")
    expect(page.locator(".boss-head")).to_contain_text("1 / 8번째")
    page.locator(".answer").first.click()
    expect(page.locator("#bossExplain .explain")).to_contain_text("정답")
    assert len(fake_ai.calls) == before


def test_bank_can_be_chosen_with_ai_connected(page, fake_ai):
    open_app(page, "#/toeic/practice", RETURNING)
    page.click('[data-part="5"]')
    page.click('#pSource [data-v="bank"]')
    before = len(fake_ai.calls)
    page.click("#pGen")
    expect(page.locator(".qset-head")).to_contain_text("문제 은행")
    page.click('[data-part="7"]')  # 고른 출처는 파트를 바꿔도 그대로다
    page.click("#pGen")
    expect(page.locator(".qset .passage")).to_be_visible()
    expect(page.locator(".qset-head")).to_contain_text("문제 은행")
    page.click('[data-part="lc1"]')
    page.click("#pGen")
    expect(page.locator(".qset .p1-photo").first).to_be_visible()
    assert len(fake_ai.calls) == before
    page.click('#pSource [data-v="ai"]')
    page.click("#pGen")
    expect(page.locator("#p1Sample")).to_be_visible()  # AI로 만들 때는 사진부터 고른다


@pytest.mark.parametrize("part, questions", [("6", 4), ("7", 5), ("7m", 5), ("lc1", 5), ("lc2", 5), ("lc3", 6), ("lc4", 6)])
def test_every_part_has_a_bank_without_a_key(page, fake_ai, part, questions):
    """키가 없어도 모든 파트를 풀고 기록이 남는다. 푼 문제는 바로 다시 나오지 않는다"""
    without_server_key(page)
    before = len(fake_ai.calls)
    open_app(page, "#/toeic/practice", RETURNING)
    page.click(f'[data-part="{part}"]')
    page.click("#pGen")
    expect(page.locator(".qset .q")).to_have_count(questions)
    expect(page.locator(".qset-head")).to_contain_text("문제 은행")
    if part == "lc1":
        page.wait_for_function("[...document.querySelectorAll('.p1-photo')].every((i) => i.complete && i.naturalWidth > 0)")
    if part == "6":
        assert page.locator(".passage .blank").count() == 4
    for q in page.locator(".qset .q").all():
        q.locator(".choice").first.click()
    page.click(".qset .submit")
    expect(page.locator(".score-line")).to_contain_text(f"{questions}문제 중")
    data = stored(page)
    section = "lc" if part.startswith("lc") else "rc"
    assert data["toeic"][section]["total"] == questions
    assert all(w["part"] == part for w in data["wrong"])
    seen = data["bankSeen"]
    assert seen and all(s.startswith(f"{part}-") for s in seen)
    if part in ("6", "7", "7m"):
        first = page.locator(".passage").inner_text()
        page.click(".qset-foot >> text=새 문제")
        expect(page.locator(".qset .submit")).to_be_visible()
        assert page.locator(".passage").inner_text() != first
    assert len(fake_ai.calls) == before


@pytest.mark.parametrize("kind", ["level", "mock", "full"])
def test_exam_from_the_bank_without_a_key(page, fake_ai, kind):
    """키가 없어도 레벨 테스트와 모의고사를 보고 예상 점수를 받는다"""
    without_server_key(page)
    before = len(fake_ai.calls)
    open_app(page, "#/toeic/exam", {**RETURNING, "settings": {"level": "basic"}})
    page.click(f'[data-start="{kind}"]')
    page.wait_for_selector("#tTimer")
    total = {"level": 16, "mock": 35, "full": 200}[kind]
    expect(page.locator("#examPanel .q")).to_have_count(total)
    passages = page.locator("#examPanel .passage").all_inner_texts()
    assert len(set(passages)) == len(passages) == {"level": 1, "mock": 3, "full": 19}[kind]  # 같은 지문이 두 번 나오지 않는다
    page.evaluate("document.querySelectorAll('#examPanel .q').forEach((q, i) => i && q.querySelector('input').click())")
    page.click("#tAnswered")  # 안 푼 문제(첫 문제)로 옮겨 간다
    expect(page.locator("#examPanel .q input").first).to_be_focused()
    page.keyboard.press("Space")
    page.reload()
    page.click("#exResume")
    expect(page.locator("#examPanel .choice input:checked")).to_have_count(total)
    writes = page.evaluate("""() => {
      let n = 0;
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) { if (k === "englishHub.v1") n++; return set.call(this, k, v); };
      document.querySelector("#tSubmit").click();
      Storage.prototype.setItem = set;
      return n;
    }""")
    assert writes == 1  # 문제마다 저장하면 기록이 많은 사람은 채점할 때 화면이 몇 초씩 멈춘다
    expect(page.locator(".result-card .big-num")).to_be_visible()
    data = stored(page)
    assert data["toeic"]["total"] == total and data["tests"][0]["level"] == {"level": "intermediate", "mock": "basic", "full": "mixed"}[kind]
    assert {"level": 12, "mock": 22, "full": 103}[kind] == len(data["bankSeen"])
    assert len(fake_ai.calls) == before


def test_dictation_without_a_key(page, fake_ai):
    without_server_key(page)
    before = len(fake_ai.calls)
    open_app(page, "#/toeic/dictation", RETURNING)
    page.click('#dictCount [data-v="3"]')
    page.click("#dictStart")
    for _ in range(3):
        page.fill("#dictInput", "the meeting")
        page.click("#dictCheck")
        expect(page.locator("#dictResult .explain")).to_be_visible()
        page.click("#dictCheck")
    expect(page.locator(".result-card .big-num")).to_be_visible()
    assert len(fake_ai.calls) == before


def test_home_and_start_guide_offer_the_bank_without_a_key(page):
    """키가 없어도 홈 코스에 듣기가 있고, 토익이 목표면 시작 가이드가 레벨 테스트부터다"""
    without_server_key(page)
    open_app(page, "#/home", {**RETURNING, "days": {TODAY: {f"p_lc{n}": 1 for n in range(1, 5)}}})
    expect(page.locator(".steps .step")).to_have_count(5)
    page.click("text=Part 2 질문-응답 듣기")
    expect(page.locator(".qset-head")).to_contain_text("문제 은행")
    page.goto(page.url.split("#")[0] + "#/welcome")
    page.click("#wzStart")
    page.click('[data-wz="next"]')
    page.click('[data-goal="toeic"]')
    page.click('[data-wz="next"]')
    page.click('[data-lv="intermediate"]')
    page.click('[data-wz="next"]')
    page.click('[data-wz="next"]')
    expect(page.locator(".wz-plan li").first).to_contain_text("레벨 테스트")


def test_connect_several_ais_and_switch(page):
    """Gemini · Claude 키를 넣고 골라 쓴다. 요청에는 고른 회사의 키와 모델만 실린다"""
    gemini, claude = "AIza" + "g" * 35, "sk-ant-api03-" + "c" * 90
    without_server_key(page)
    sent = []
    page.route("**/api/key-check", lambda r: (sent.append(r.request.headers), r.fulfill(content_type="application/json", body='{"ok": true}')))
    open_app(page, "#/settings", RETURNING)
    expect(page.locator(".ai-state")).to_contain_text("연결되지 않았어요")
    page.fill("#keyInput", gemini)
    page.click("#keySave")
    expect(page.locator(".ai-state")).to_contain_text("Gemini로 연결됨")
    page.click('#aiPick [data-v="claude"]')
    page.fill("#keyInput", gemini)
    page.click("#keySave")  # Claude 칸에 다른 모양의 키: 보내지 않고 막는다
    expect(page.locator(".toast").last).to_contain_text("Claude 키 모양이 아니에요")
    assert len(sent) == 1
    page.fill("#keyInput", claude)
    page.click("#keySave")
    expect(page.locator(".ai-state")).to_contain_text("Claude로 연결됨")
    page.select_option("#aiModel", "claude-haiku-5-5")
    with page.expect_request("**/api/toeic") as req:
        page.evaluate("async () => (await import('/static/js/core/api.js')).api('/api/toeic', { part: '5', count: 3, level: 'basic' })")
    h = req.value.headers
    assert h["x-ai-key"] == claude and h["x-ai-model"] == "claude-haiku-5-5" and gemini not in json.dumps(h)
    page.click('#aiPick [data-v="gemini"]')
    page.click("#aiUse")
    expect(page.locator(".ai-state")).to_contain_text("Gemini로 연결됨")
    assert claude not in page.evaluate("localStorage.getItem('englishHub.v1')")  # 백업에 들어가는 기록에는 키가 없다
    page.click("#keyClear")
    expect(page.locator(".ai-state")).to_contain_text("Claude로 연결됨")  # 남은 키로 이어서 쓴다


@pytest.mark.parametrize("page", [{"width": 320, "height": 700}], indirect=True)
def test_narrow_phone_does_not_scroll_sideways(page):
    """가장 좁은 휴대폰에서도 화면이 옆으로 넘치지 않는다"""
    for path in ("#/home", "#/toeic/practice", "#/toeic/exam", "#/settings"):
        open_app(page, path, RETURNING)
        page.wait_for_timeout(200)
        assert page.evaluate("document.documentElement.scrollWidth") <= 320, path
        wide = page.evaluate("[...document.querySelectorAll('.view.active .card, .view.active .streak-pill')].filter((e) => e.getBoundingClientRect().right > 320).map((e) => e.className)")
        assert not wide, (path, wide)


@pytest.mark.parametrize("page", [{"width": 320, "height": 700}], indirect=True)
def test_exam_bar_fits_a_narrow_phone(page):
    """가장 좁은 휴대폰에서도 시험 막대의 재생 · 답한 수 · 시간 · 제출이 모두 보이고, 시험 기록이 넘치지 않는다"""
    without_server_key(page)
    data = RETURNING | {"tests": [{"type": "full", "level": "mixed", "lc": 495, "rc": 495, "total": 990, "date": 1767225600000}]}
    open_app(page, "#/toeic/exam", data)
    assert page.evaluate("document.querySelector('#examHistory .table').getBoundingClientRect().right <= document.querySelector('#examHistory').getBoundingClientRect().right")
    page.click('[data-start="full"]')
    page.wait_for_selector("#tTimer")
    assert page.evaluate("""() => { const b = document.querySelector('.test-bar').getBoundingClientRect();
      return ['lcAuto', 'tAnswered', 'tTimer', 'tSubmit'].map((id) => document.getElementById(id).getBoundingClientRect())
        .every((r) => r.width > 0 && r.left >= b.left && r.right <= b.right && r.height < 40); }""")
    assert page.evaluate("document.documentElement.scrollWidth") <= 320


def test_every_setting_has_a_name(page):
    """화면 읽기 프로그램이 설정마다 이름을 읽을 수 있다"""
    open_app(page, "#/settings", RETURNING)
    nameless = page.evaluate("""[...document.querySelectorAll('#view-settings input, #view-settings select')]
        .filter((e) => !e.classList.contains('hidden') && !e.getAttribute('aria-label') && !e.placeholder && ![...e.labels].some((l) => l.innerText.trim()))
        .map((e) => e.id || e.outerHTML)""")
    assert nameless == []


AUDIO_LOG = """() => {
  window.played = []; window.spoken = [];
  HTMLMediaElement.prototype.play = function () { played.push(this.src.split('/').pop()); setTimeout(() => this.onended?.(), 5); return Promise.resolve(); };
  speechSynthesis.speak = (u) => { spoken.push(u.text); setTimeout(() => u.onend?.(), 5); };
}"""


def test_bank_listening_uses_audio_files(page):
    """문제 은행 듣기는 미리 만든 음성 파일로 읽고, 재생할 수 없으면 브라우저 음성으로 읽는다"""
    without_server_key(page)
    open_app(page, "#/toeic", RETURNING)
    page.evaluate(AUDIO_LOG)
    page.click('[data-part="lc2"]')
    page.click("#pGen")
    play = page.locator("#pArea .play").first
    play.click()
    expect(play).to_contain_text("멈춤")
    expect(play).to_contain_text("듣기")
    assert len(page.evaluate("played")) == 7  # 질문 + (글자 + 응답) × 3
    assert page.evaluate("spoken") == []
    assert page.request.get(f"{page.base}static/audio/{page.evaluate('played[0]')}").headers["content-type"] == "audio/mpeg"
    page.evaluate("() => { HTMLMediaElement.prototype.play = () => Promise.reject(new Error('blocked')); played.length = 0; }")
    play.click()
    expect(play).to_contain_text("멈춤")
    expect(play).to_contain_text("듣기")
    spoken = page.evaluate("spoken")
    assert len(spoken) == 4 and spoken[1].startswith("A. ")


class SyncServer:
    """동기화 서버 흉내: 판 번호가 맞을 때만 저장한다. 실제 DB 동작은 tests/test_sync.py가 확인한다"""

    def __init__(self):
        self.boxes, self.bodies = {}, []

    def __call__(self, route):
        body, what = route.request.post_data_json, route.request.url.rsplit("/", 1)[1]
        self.bodies.append(route.request.post_data)
        rev, data = self.boxes.get(body["id"], (0, None))
        if what == "pull":
            return route.fulfill(json={"rev": rev, "data": None if rev == body.get("rev") else data})
        if what == "delete":
            self.boxes.pop(body["id"], None)
            return route.fulfill(json={"ok": True})
        if rev != body["rev"]:
            return route.fulfill(status=409, json={"detail": "다른 기기가 먼저 저장했어요."})
        self.boxes[body["id"]] = (rev + 1, body["data"])
        route.fulfill(json={"rev": rev + 1})


@pytest.fixture
def two_devices(browser, base_url):
    """기록이 서로 다른 두 기기 (같은 동기화 서버를 쓴다)"""
    server, pages, errors = SyncServer(), [], []
    for data in ({**RETURNING, "xp": 100, "words": [word("budget")], "settings": {"nickname": "민지"}}, {**RETURNING, "xp": 30, "words": [word("invoice")]}):
        pg = browser.new_context(locale="ko-KR", service_workers="block").new_page()
        pg.set_default_timeout(10_000)
        pg.base = base_url
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.route("**/api/sync/*", server)
        pg.route("**/api/health", lambda r: r.fulfill(json={"ok": True, "ai_ready": False, "user_key": True, "providers": PROVIDERS, "sync": True}))
        open_app(pg, "#/settings", data)
        pages.append(pg)
    yield (*pages, server)
    for pg in pages:
        pg.context.close()
    assert not errors


def sync_now(page):
    page.click("#syncNow")
    expect(page.locator("#toast")).to_contain_text("동기화했어요")
    page.evaluate("document.querySelector('#toast').textContent = ''")


def link_devices(a, b):
    a.click("#syncStart")
    code = a.locator("#syncCode").inner_text()
    b.click("#syncJoin")
    b.fill("#dlgInput", code.lower().replace("-", " "))
    b.click("#dlgOk")
    expect(b.locator("#syncCode")).to_have_text(code)
    return code


def test_sync_merges_two_devices(two_devices):
    """두 기기의 기록이 합쳐지고, 양쪽에서 따로 공부해도 하나도 잃지 않는다. 서버에는 암호문만 간다"""
    a, b, server = two_devices
    code = link_devices(a, b)
    sync_now(a)
    for pg in (a, b):
        d = stored(pg)
        assert {w["word"] for w in d["words"]} == {"budget", "invoice"} and d["xp"] == 100 and d["settings"]["nickname"] == "민지"
    study = "async ([w, n]) => { const { db, save } = await import('/static/js/core/store.js'); db.xp += n; db.words.push({ word: w, meaning_ko: w, added: 1, due: 1, interval: 0, reps: 0, ease: 2.5 }); save(); }"
    a.evaluate(study, ["refund", 5])
    b.evaluate(study, ["agenda", 7])
    a.evaluate("async () => { const { db, save } = await import('/static/js/core/store.js'); db.words = db.words.filter((w) => w.word !== 'invoice'); save(); }")
    for pg in (a, b, a):
        sync_now(pg)
    for pg in (a, b):
        d = stored(pg)
        assert {w["word"] for w in d["words"]} == {"budget", "refund", "agenda"} and d["xp"] == 112
    sent = "".join(server.bodies)
    assert not any(x in sent for x in (code, code.replace("-", ""), "budget", "민지"))
    assert code not in json.dumps(stored(a))  # 백업 파일에 코드가 들어가지 않는다


def test_reset_and_erase_do_not_spread(two_devices):
    """한 기기에서 모든 기록을 지워도 다른 기기는 그대로이고, 서버 기록을 지우면 다른 기기가 되살리지 않는다"""
    a, b, server = two_devices
    link_devices(a, b)
    sync_now(a)
    b.click("#resetBtn")
    b.fill("#dlgInput", "초기화")
    with b.expect_navigation():
        b.click("#dlgOk")
    expect(b.locator("#view-welcome")).to_be_visible()
    assert b.evaluate("localStorage.getItem('englishHub.sync')") is None
    sync_now(a)
    assert len(stored(a)["words"]) == 2
    server.boxes.clear()
    a.click("#syncNow")
    expect(a.locator("#syncStart")).to_be_visible()
    assert server.boxes == {} and len(stored(a)["words"]) == 2


def test_wrong_sync_code_changes_nothing(two_devices):
    _, b, server = two_devices
    before = stored(b)
    for code, message in (("abc", "코드 모양"), ("0" * 28, "저장한 기록이 없어요")):
        b.click("#syncJoin")
        b.fill("#dlgInput", code)
        b.click("#dlgOk")
        expect(b.locator("#toast")).to_contain_text(message)
    assert stored(b) == before and server.boxes == {}
