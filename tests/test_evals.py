"""AI 시험지: 문제 자체가 올바른지, 채점이 맞게 되는지 (AI는 부르지 않는다)"""

import asyncio
import json
import re
from pathlib import Path

from app.schemas import ToeicQuestion
from evals import run as ev

ROOT = Path(__file__).resolve().parent.parent


def test_exam_questions_are_valid_and_not_in_the_bank():
    bank = (ROOT / "static/js/data/part5.js").read_text(encoding="utf-8")
    assert len(ev.QUESTIONS) == 40 and len({q["question"] for q in ev.QUESTIONS}) == 40
    for q in ev.QUESTIONS:
        assert q["question"].count("-------") == 1 and len({c.lower() for c in q["choices"]}) == 4, q
        assert q["answer"] in q["choices"], q
        assert q["question"] not in bank  # 연습 문제로 학습시킨 AI가 답을 외워서 맞히면 안 된다
    spots = [q["choices"].index(q["answer"]) for q in ev.QUESTIONS]
    assert all(spots.count(i) == 10 for i in range(4))


def test_exam_sentences_are_valid():
    wrong = [s for s in ev.SENTENCES if s["must"]]
    assert len(wrong) == 20 and len(ev.SENTENCES) == 30
    for s in wrong:
        assert not re.search(s["must"], s["text"], re.I), s  # 틀린 문장이 그대로 통과하면 안 된다
        assert re.search(s["must"], s["fixed"], re.I), s


def test_sentence_grading():
    bad = {"text": "She go to school.", "must": r"\bgoes\b", "fixed": "She goes to school."}
    good = {"text": "I like tea.", "must": "", "fixed": ""}
    assert ev.grade_sentence(bad, False, "She goes to school.")
    assert not ev.grade_sentence(bad, True, "She goes to school.")  # 고쳐 놓고 '자연스럽다'고 한 경우
    assert not ev.grade_sentence(bad, False, "She go to the school.")
    assert ev.grade_sentence(good, True, "I like tea.") and not ev.grade_sentence(good, False, "I love tea.")


def _q(**kw):
    base = dict(question="The report ------- yesterday.", choices=["was sent", "sends", "send", "sending"], answer_index=0,
                category="수동태", explanation_ko="보고서는 보내지는 대상이에요.", key_word="report", key_word_ko="보고서")
    return ToeicQuestion(**(base | kw))


def test_generated_question_problems():
    assert ev.question_problem(_q()) == ""
    for broken in (dict(question="No blank here."), dict(choices=["a", "a", "b", "c"]), dict(choices=["a", "b", "c"]),
                   dict(answer_index=4), dict(explanation_ko="Passive voice."), dict(key_word="")):
        assert ev.question_problem(_q(**broken)), broken


def test_run_scores_each_part_and_survives_errors(fake, tmp_path):
    from fastapi import HTTPException
    right = [q["choices"].index(q["answer"]) for q in ev.QUESTIONS]
    for i in range(0, 40, 10):
        fake.on("Solved", {"answers": right[i:i + 10] if i else [(a + 1) % 4 for a in right[:10]]})  # 첫 묶음만 모두 틀린다
    fake.on("Correction", HTTPException(503, "혼잡"))
    for s in ev.SENTENCES[1:]:
        fake.on("Correction", {"is_natural": not s["must"], "corrected": s["fixed"] or s["text"], "explanation_ko": "", "alternatives": []})
    good = _q().model_dump()
    for i in range(3):
        fake.on("ToeicSet", {"passage": "", "questions": [{**good, "question": f"Report {i}{j} ------- yesterday."} for j in range(5)]})
    r = asyncio.run(ev.evaluate(parallel=1))
    assert (r["solve"]["ok"], r["solve"]["total"]) == (30, 40)
    assert (r["correct"]["ok"], r["correct"]["total"], r["correct"]["errors"]) == (29, 29, 1)  # 서버 오류는 오답으로 세지 않는다
    assert (r["write"]["ok"], r["write"]["total"]) == (15, 15)
    out = ev.save("시험 AI", r, tmp_path)
    assert json.loads(out.read_text(encoding="utf-8"))["solve"]["ok"] == 30
    table = ev.compare(tmp_path)
    assert "시험 AI" in table and "75%" in table and "혼잡" not in table
