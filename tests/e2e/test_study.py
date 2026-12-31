"""매일 쓰면서 부딪히는 흐름: 채점 표시 · 모의고사 다시 보기 · 오늘의 코스 · 받아쓰기 · 보스전 · AI 없이 단어와 플랜 쓰기"""

import re

import pytest

from .conftest import open_app
from .test_flows import AUDIO_LOG, RETURNING, TODAY, evil, evils, expect, marks, store_backup, stored, without_server_key, word

pytestmark = pytest.mark.e2e
PICK_WRONG = "document.querySelectorAll('.qset .q').forEach((q) => q.querySelectorAll('input')[1].click())"


@pytest.fixture
def nokey(page):
    without_server_key(page)
    return page


def color(page, sel, prop="borderTopColor"):
    return page.locator(sel).first.evaluate("(e, p) => { e.style.transition = 'none'; return getComputedStyle(e)[p]; }", prop)


def test_graded_choice_shows_right_or_wrong(nokey):
    """채점하면 내가 고른 답이 맞았는지 색으로 보인다 (고르는 중의 색이 남지 않는다)"""
    page = nokey
    open_app(page, "#/toeic/practice", RETURNING)
    page.click('#pCount [data-v="10"]')
    page.click("#pGen")
    expect(page.locator(".qset .q")).to_have_count(10)
    page.evaluate(PICK_WRONG)
    chosen = color(page, ".choice:has(input:checked)")
    page.click(".qset .submit")
    expect(page.locator(".choice.wrong").first).to_be_visible()
    good, bad = color(page, ".choice.correct"), color(page, ".choice.wrong")
    assert len({chosen, good, bad}) == 3
    ok = page.locator(".choice.correct:has(input:checked)")
    if ok.count():
        assert color(page, ".choice.correct:has(input:checked)") == good


def start_full(page, data=RETURNING):
    open_app(page, "#/toeic/exam", data)
    page.click('[data-start="full"]')
    page.wait_for_selector("#tTimer")


def answer(page, n, right=False):
    """앞에서부터 n문제에 답한다"""
    page.evaluate("""([n, right]) => {
      const results = JSON.parse(localStorage.getItem('englishHub.exam')).results;
      const keys = results.flatMap((r) => (r.items || (r.sets || [r]).flatMap((s) => s.questions)).map((q) => q.answer_index));
      [...document.querySelectorAll('#examPanel .q')].slice(0, n).forEach((q, i) => { const c = q.querySelectorAll('input'); c[(keys[i] + (right ? 0 : 1)) % c.length].click(); });
    }""", [n, right])


def submit(page):
    page.click("#tSubmit")
    if page.locator("#dlgOk").is_visible():
        page.click("#dlgOk")
    expect(page.locator(".result-card .big-num")).to_be_visible()


def test_unanswered_questions_do_not_flood_the_notes(nokey):
    """조금만 풀고 낸 모의고사: 답한 문제만 오답 노트 · 단어장 · 통계에 들어가고, 예상 점수는 흔들리지 않는다"""
    page = nokey
    recent = [{"s": s, "ok": 1, "lv": "intermediate", "t": i} for i in range(20) for s in ("lc", "rc")]
    start_full(page, {**RETURNING, "toeic": {"correct": 0, "total": 0, "cats": {}, "recent": recent}})
    answer(page, 8)
    submit(page)
    d = stored(page)
    assert len(d["wrong"]) == 8 and d["toeic"]["total"] == 8 and len(d["words"]) <= 8 and len(d["bankSeen"]) == 8
    assert d["tests"][0]["partial"] is True
    expect(page.locator(".result-card")).to_contain_text("예상 점수에는 넣지 않아요")
    page.goto(page.base + "#/home")
    assert int(page.locator(".pred-total").inner_text()) > 500


def test_full_mock_result_matches_home_and_limits_words(nokey):
    page = nokey
    start_full(page)
    answer(page, 200)
    page.evaluate("[...document.querySelectorAll('#tLC .q')].slice(0, 10).forEach((q) => q.querySelector('input').click())")
    submit(page)
    total = int(re.match(r"\d+", page.locator(".result-card .big-num").inner_text())[0])
    d = stored(page)
    right = d["toeic"]["correct"]
    assert len(d["wrong"]) == 200 - right and len(d["words"]) == 20
    page.goto(page.base + "#/home")
    assert int(page.locator(".pred-total").inner_text()) == total


def test_perfect_full_mock_is_990(nokey):
    page = nokey
    start_full(page, {**RETURNING, "settings": {"rate": 0.9}})
    answer(page, 200, right=True)
    submit(page)
    expect(page.locator(".result-card .big-num")).to_contain_text("990")
    assert stored(page)["settings"]["rate"] == 0.9  # 시험 결과로 듣기 속도를 바꾸지 않는다


def test_exam_review_survives_leaving_and_reload(nokey):
    """결과를 보다가 다른 화면에 다녀와도 해설이 그대로이고, 나중에 기록에서 다시 열 수 있다. 듣기도 다시 들린다"""
    page = nokey
    start_full(page)
    page.evaluate(AUDIO_LOG)
    first = page.locator("#examPanel .play").first
    first.click()
    expect(first).to_contain_text("0회 남음")
    answer(page, 200)
    page.evaluate("document.querySelector('#examPanel .q input').click()")
    submit(page)
    expect(first).to_be_enabled()
    expect(first).not_to_contain_text("남음")
    picks = page.evaluate("[...document.querySelectorAll('#examPanel .choice input:checked')].map((i) => i.value)")
    page.goto(page.base + "#/grammar")
    page.goto(page.base + "#/toeic/exam")
    expect(page.locator(".result-card .big-num")).to_be_visible()
    before = stored(page)

    page.reload()
    page.click("[data-review]")
    expect(page.locator("#examPanel .explain:not(.hidden)")).to_have_count(200)
    assert page.evaluate("[...document.querySelectorAll('#examPanel .choice input:checked')].map((i) => i.value)") == picks
    after = stored(page)
    assert after["toeic"]["total"] == before["toeic"]["total"] and len(after["tests"]) == 1  # 다시 봐도 기록은 늘지 않는다
    right = page.locator("#examPanel .q.is-ok").count()
    page.click("#onlyWrong")
    expect(page.locator("#examPanel .q:visible")).to_have_count(200 - right)
    page.click("#rMenu")
    expect(page.locator('[data-start="full"]')).to_be_visible()


@pytest.mark.parametrize("change", [
    {"parts": {evil("name"): {"ok": evil("ok"), "n": evil("n")}}, **evils("level", "lc", "rc", "total")},
    {"parts": None, "type": evil("type")},
], ids=["values", "missing"])
def test_tampered_record_cannot_run_in_exam_review(nokey, change):
    """다시 볼 시험의 점수 기록이 손댄 백업으로 바뀌어도 스크립트가 실행되지 않고, 해설은 열린다"""
    page = nokey
    start_full(page)
    answer(page, 5)
    submit(page)
    data = stored(page)
    data["tests"][0] |= change
    store_backup(page, data)
    page.locator("[data-review]").first.click()
    expect(page.locator(".result-card .big-num")).to_be_visible()
    expect(page.locator("#examPanel .explain").first).to_be_visible()
    page.wait_for_timeout(200)
    assert marks(page) == []


def test_exam_listening_plays_on_by_itself(nokey):
    """실전 모의고사: 한 번 누르면 실제 시험처럼 1.0배로 다음 문제까지 이어서 들려준다"""
    page = nokey
    start_full(page, {**RETURNING, "settings": {"rate": 0.8}})
    page.evaluate(AUDIO_LOG.replace("played.push(", "(window.rates ||= []).push(this.playbackRate); played.push("))
    page.click("#lcAuto")
    expect(page.locator("#examPanel .play").nth(1)).to_contain_text("0회 남음", timeout=15_000)
    assert set(page.evaluate("rates")) == {1}
    page.click("#lcAuto")
    expect(page.locator("#lcAuto")).to_contain_text("이어서")
    n = page.locator("#examPanel .play:disabled").count()
    page.wait_for_timeout(6000)
    assert page.locator("#examPanel .play:disabled").count() == n


def test_course_starts_todays_part(nokey):
    """오늘의 코스는 날마다 다른 파트를 내고, 누르면 그 파트가 바로 열린다"""
    page = nokey
    open_app(page, "#/home", RETURNING)
    want = page.evaluate("""async (d) => { const { courseTask } = await import('/static/js/core/course.js');
      return ['rc', 'lc'].map((s) => courseTask(s, { rc: 5, lc: 3 }, {}, d).part); }""", TODAY)
    for step, part in zip((2, 3), want):
        page.goto(page.base + "#/home")
        page.click(f'[data-step="{step}"]')
        expect(page.locator(".qset .submit")).to_be_visible()
        assert page.locator(f'.part[data-part="{part}"]').evaluate("e => e.classList.contains('on')")
        page.evaluate("document.querySelectorAll('.qset .q').forEach((q) => q.querySelector('input').click())")
        page.click(".qset .submit")
        expect(page.locator(".score-line")).to_be_visible()
    page.goto(page.base + "#/home")
    assert stored(page)["days"][TODAY][f"p_{want[0]}"] > 0


def test_dictation_enter_shows_the_correction(nokey):
    page = nokey
    open_app(page, "#/toeic/dictation", RETURNING)
    page.click('#dictCount [data-v="3"]')
    page.click("#dictStart")
    page.fill("#dictInput", "the meeting")
    page.press("#dictInput", "Enter")
    page.wait_for_timeout(200)
    expect(page.locator("#dictResult .explain")).to_be_visible()
    page.keyboard.press("Enter")
    expect(page.locator(".focus-top")).to_contain_text("2 / 3")


def test_boss_timer_is_visible_and_waits(nokey):
    """남은 시간 막대가 보이고, 다른 화면에 가 있는 동안은 시간이 멈춘다"""
    page = nokey
    open_app(page, "#/toeic/practice", RETURNING)
    page.click("#bossStart")
    bar = page.locator("#bossTime")
    expect(bar).to_be_visible()
    assert page.locator(".meter.timer").bounding_box()["width"] > 200
    left = "parseFloat(document.querySelector('#bossTime').style.width)"
    page.goto(page.base + "#/home")
    before = page.evaluate(left)
    page.wait_for_timeout(2500)
    assert page.evaluate(left) == before
    page.goto(page.base + "#/toeic/practice")
    page.wait_for_timeout(400)
    assert before - 4 < page.evaluate(left) < before


def test_wrong_listening_question_can_be_heard_again(nokey):
    """오답 노트의 듣기 문제는 대본을 먼저 보여 주지 않고 소리로 들려주고, 채점한 뒤에 대본을 보여 준다"""
    page = nokey
    open_app(page, "#/toeic/practice", RETURNING)
    page.evaluate(AUDIO_LOG)
    for part in ("lc1", "lc2", "lc3"):
        page.click(f'[data-part="{part}"]')
        page.click("#pGen")
        expect(page.locator(".qset .submit")).to_be_visible()
        page.evaluate("""() => document.querySelectorAll('.qset .q').forEach((q) => q.querySelectorAll('input')[1].click())""")
        page.click(".qset .submit")
        expect(page.locator(".score-line")).to_be_visible()
    parts = {w["part"] for w in stored(page)["wrong"]}
    page.click('.tabs [data-tab="wrong"]')
    for part in parts:
        page.click(f'#wrongPart [data-v="{part}"]')
        q = page.locator("#wrongSet .q").first
        expect(q.locator(".play")).to_be_visible()
        expect(q.locator(".script")).to_have_count(0)
        page.evaluate("played.length = 0")
        q.locator(".play").click()
        page.wait_for_function("played.length > 2")
        assert page.evaluate("spoken") == []
        if part == "lc1":
            expect(q.locator(".p1-photo")).to_be_visible()
        page.evaluate("document.querySelectorAll('#wrongSet .q').forEach((q) => q.querySelector('input').click())")
        page.click("#wrongSet .submit")
        expect(q.locator(".script")).to_be_visible()


def test_add_and_look_up_words_without_ai(nokey):
    """키가 없어도 앱에 있는 단어는 뜻을 찾아 주고, 없는 단어는 직접 적어 넣는다"""
    page = nokey
    open_app(page, "#/words/list", RETURNING)
    page.fill("#newWord", "Deadlines")
    page.press("#newWord", "Enter")
    expect(page.locator("#wBody")).to_contain_text("마감")
    page.fill("#newWord", "serendipity")
    page.press("#newWord", "Enter")
    expect(page.locator('dialog [name="word"]')).to_have_value("serendipity")
    page.fill('dialog [name="meaning_ko"]', "뜻밖의 행운")
    page.click('dialog [type="submit"]')
    expect(page.locator("#wBody")).to_contain_text("뜻밖의 행운")
    page.click("#addHand")
    page.fill('dialog [name="word"]', "serendipity")
    page.fill('dialog [name="meaning_ko"]', "x")
    page.click('dialog [type="submit"]')
    expect(page.locator(".dlg-error")).to_contain_text("이미")
    page.click("dialog [data-cancel]")
    assert [w["word"] for w in stored(page)["words"]] == ["serendipity", "deadline"]

    page.goto(page.base + "#/grammar/sentence")
    page.evaluate("document.querySelector('.g-why p').insertAdjacentHTML('beforeend', ' <span id=t1>budget</span> <span id=t2>zebra</span>')")
    page.dblclick("#t1")
    expect(page.locator("#wordPopup .pop-mean")).to_contain_text("예산")
    page.click("#popSave")
    page.dblclick("#t2")
    page.click("#popHand")
    expect(page.locator('dialog [name="word"]')).to_have_value("zebra")


def test_weekly_plan_without_ai(nokey, fake_ai):
    page = nokey
    before = len(fake_ai.calls)
    open_app(page, "#/home", RETURNING)
    page.click("#planMake")
    expect(page.locator("#homePlan .ptask")).to_have_count(3)
    page.goto(page.base + "#/records")
    expect(page.locator(".pday")).to_have_count(7)
    assert len(fake_ai.calls) == before


def test_ai_banner_stays_closed(nokey):
    """한 번 닫은 AI 연결 안내는 새 창에서도 다시 뜨지 않는다"""
    page = nokey
    open_app(page, "#/home", RETURNING)
    page.click("#aiBannerClose")
    other = page.context.new_page()
    without_server_key(other)
    with other.expect_response("**/api/health"):
        other.goto(page.base + "#/home")
    other.wait_for_timeout(300)
    expect(other.locator("#aiBanner")).to_be_hidden()


def test_imported_text_listening_counts_and_stops(nokey):
    """글을 끝까지 들은 뒤 '다 읽었어요'를 눌러도 기록이 남고, 다른 화면으로 가면 읽기를 멈춘다"""
    page = nokey
    text = " ".join(f"This is sentence number {n} of the story." for n in ("one", "two", "three", "four"))
    open_app(page, "#/reading/library", RETURNING)
    page.evaluate("() => { window.spoken = []; speechSynthesis.speak = (u) => { spoken.push(u.text); setTimeout(() => u.onend?.(), 5); }; }")
    page.fill("#libText", text)
    page.click("#libAdd")
    page.click("#libPlay")
    page.wait_for_function("spoken.length === 1")
    page.goto(page.base + "#/home")
    page.wait_for_timeout(800)
    assert len(page.evaluate("spoken")) == 1
    page.goto(page.base + "#/reading/library")
    page.click("#libPlay")
    page.wait_for_function("spoken.length >= 4")
    expect(page.locator("#libPlay")).to_contain_text("처음부터")
    page.click("#libDone")
    assert stored(page)["days"][TODAY]["reading"] == 1


def test_grammar_quiz_choices_are_shuffled(nokey):
    page = nokey
    spots = set()
    open_app(page, "#/home", RETURNING)
    page.goto(page.base + "#/grammar/sentence")
    for _ in range(6):
        page.reload()
        q = page.locator(".g-q").first
        q.locator(".g-choice").first.click()
        spots.add(q.locator(".g-choice").evaluate_all("(all) => all.findIndex((c) => c.classList.contains('right'))"))
    assert len(spots) > 1


def test_daily_words_continue_after_all_builtin_words(nokey):
    """내장 단어를 다 외운 뒤에도 '오늘의 단어'를 할 수 있다: 약한 단어부터 다시"""
    page = nokey
    open_app(page, "#/home", RETURNING)
    page.evaluate("""async () => {
      const { ALL_WORDS } = await import('/static/js/data/words.js'); const { db, save } = await import('/static/js/core/store.js');
      db.words = ALL_WORDS.map((w, i) => ({ ...w, ease: i < 5 ? 1.3 : 2.5, interval: 9, reps: 3, due: Date.now() + 1e9, added: 1 })); save(); }""")
    page.goto(page.base + "#/words/daily")
    page.click("#dGet")
    expect(page.locator(".word-card")).to_be_visible()
    words = [w["word"] for w in stored(page)["daily"]["sets"][TODAY]["words"]]
    weak = page.evaluate("async () => (await import('/static/js/data/words.js')).ALL_WORDS.slice(0, 5).map((w) => w.word)")
    assert sorted(words) == sorted(weak)


def test_badge_does_not_cover_an_error(nokey):
    """오류를 알리는 동안 배지 알림이 와도 덮지 않고, 오류가 사라진 뒤에 보여 준다"""
    page = nokey
    open_app(page, "#/home", RETURNING)
    page.evaluate("""async () => { const { toast } = await import('/static/js/core/ui.js'); toast('첫 오류', 'bad'); toast('배지', 'good'); }""")
    expect(page.locator("#toast")).to_have_text("첫 오류")
    page.evaluate("async () => (await import('/static/js/core/ui.js')).toast('다음 오류', 'bad')")
    expect(page.locator("#toast")).to_have_text("다음 오류", timeout=300)
    expect(page.locator("#toast")).to_have_text("배지")


def test_unknown_tab_address_opens_a_real_tab(nokey):
    page = nokey
    open_app(page, "#/home", RETURNING)
    for path in ("words/game", "toeic/x", "reading/writing", "speaking/x"):
        page.goto(page.base + f"#/{path}")
        expect(page.locator(".view.active [data-panel]:not(.hidden)")).to_have_count(1)


def others(part, keep):
    """keep번 세트만 안 푼 것으로 남긴다"""
    return RETURNING | {"bankSeen": [f"{part}-{n}" for n in range(1, 19) if n != keep]}


def test_graphic_question_shows_its_table(nokey):
    """표를 보고 답하는 듣기 문제: 풀 때도, 오답 노트에서 다시 풀 때도 표가 보인다"""
    page = nokey
    open_app(page, "#/toeic/practice", others("lc3", 6))
    page.click('[data-part="lc3"]')
    page.click('#pCount [data-v="1"]')
    page.click("#pGen")
    table = page.locator(".qset table.graphic")
    expect(table).to_have_count(1)
    expect(table.locator("caption")).to_have_text("Departures to Boston")
    expect(table.locator("tr")).to_have_count(5)
    page.evaluate("""() => document.querySelectorAll('.qset .q').forEach((q) => {
      const c = [...q.querySelectorAll('.choice')]; (c.find((x) => x.innerText.includes('Flight 214')) || c[0]).querySelector('input').click(); })""")
    page.click(".qset .submit")
    expect(page.locator(".score-line")).to_be_visible()
    assert any(w.get("graphic") for w in stored(page)["wrong"])
    page.click('.tabs [data-tab="wrong"]')
    expect(page.locator("#wrongSet table.graphic caption")).to_have_text("Departures to Boston")


def test_sentence_position_question(nokey):
    """문장 위치 문제: 지문에 자리 번호가 보이고 보기는 [1]~[4] 순서 그대로다"""
    page = nokey
    open_app(page, "#/toeic/practice", others("7", 4))
    page.click('[data-part="7"]')
    page.click('#pCount [data-v="5"]')
    page.click("#pGen")
    q = page.locator(".qset .q", has_text="In which of the positions marked")
    expect(q).to_have_count(1)
    assert q.locator(".ctext").all_inner_texts() == ["[1]", "[2]", "[3]", "[4]"]
    passage = page.locator(".passage").first.inner_text()
    assert all(f"— [{n}] —" in passage for n in range(1, 5))
