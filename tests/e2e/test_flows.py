"""브라우저로 주요 흐름을 끝까지 눌러 보는 e2e 테스트 (AI 응답은 tests/e2e/fake_ai.py의 가짜 응답)."""

import re

import pytest
from playwright.sync_api import expect

from .conftest import open_app

pytestmark = pytest.mark.e2e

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
    # 퀴즈: 다음 문제가 뜰 때까지 기다렸다가 누른다 (틀리면 다시 나오므로 횟수 대신 시간으로 제한)
    page.wait_for_selector(".answer:not([disabled])")
    for _ in range(60):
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
        {**q, "id": "a", "category": "전치사", "hits": 1, "next": 0}, {**q, "id": "b", "category": "전치사"}, {**q, "id": "c", "category": "품사"},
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
