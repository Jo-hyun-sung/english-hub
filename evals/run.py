"""AI 시험지: 어떤 AI가 이 앱의 일을 얼마나 잘하는지 같은 문제로 채점해서 비교한다.

    풀이  토익 Part 5 40문제 (정답이 정해져 있음)
    교정  틀린 문장 20개를 고치는지 + 맞는 문장 10개를 그대로 두는지
    출제  Part 5 문제 15개를 앱이 쓸 수 있는 모양으로 만드는지 (내용은 결과 파일을 열어 사람이 확인)

실행 (키 모양으로 회사를 알아낸다. 키는 환경 변수로만 받고 저장하지 않는다):
    PowerShell:  $env:EVAL_KEY = "내 키"; uv run python -m evals.run
    모델 지정:   $env:EVAL_MODEL = "claude-haiku-5-5"
    직접 만든 AI: OpenAI Responses API와 호환되는 서버를 띄운 뒤
                 $env:OPENAI_BASE_URL = "http://localhost:8000/v1"; $env:EVAL_KEY = "sk-local-0000000000000000"; $env:EVAL_MODEL = "내 모델"
    앱이 쓰는 그대로: start_my_ai.bat을 켠 채로 $env:LOCAL_AI_URL = "http://127.0.0.1:8766/v1"; $env:LOCAL_AI_LORA = "0.5" (EVAL_KEY 없이)

결과는 evals/results/에 저장되고, 지금까지 채점한 AI를 표로 비교한다. 문제는 사이트의 문제 은행과 겹치지 않는다.
⚠️ evals/의 문제를 AI 학습 자료에 넣지 말 것 (답을 외우면 점수를 믿을 수 없다).
"""

import asyncio
import json
import os
import re
import sys
import time
from pathlib import Path

from fastapi import HTTPException

from app import llm, prompts
from app.schemas import Correction, Solved, ToeicQuestion, ToeicSet

HERE = Path(__file__).resolve().parent
RESULTS = HERE / "results"


def _load(name: str, *fields: str) -> list[dict]:
    return [dict(zip(fields, row, strict=True)) for row in json.loads((HERE / name).read_text(encoding="utf-8"))]


QUESTIONS = _load("questions.json", "question", "choices", "answer")
SENTENCES = _load("sentences.json", "text", "must", "fixed")  # must: 고친 문장에 있어야 할 표현(정규식). 비어 있으면 원래 맞는 문장
PARTS = {"solve": "풀이", "correct": "교정", "write": "출제"}


def grade_sentence(s: dict, is_natural: bool, corrected: str) -> bool:
    return not is_natural and bool(re.search(s["must"], corrected, re.I)) if s["must"] else is_natural


def question_problem(q: ToeicQuestion) -> str:
    """앱에서 쓸 수 없는 이유. 쓸 수 있으면 빈 문자열"""
    if len(re.findall(r"-{3,}", q.question)) != 1:
        return "빈칸이 하나가 아님"
    if len(q.choices) != 4 or len({c.strip().lower() for c in q.choices}) != 4:
        return "서로 다른 보기 4개가 아님"
    if not 0 <= q.answer_index < 4:
        return "정답 번호가 없음"
    if not re.search("[가-힣]", q.explanation_ko):
        return "한국어 해설이 없음"
    if not q.key_word.strip():
        return "핵심 단어가 없음"
    return ""


async def _solve(start: int) -> list[dict]:
    batch = QUESTIONS[start:start + 10]
    listing = "\n\n".join(f"Q{i + 1}. {q['question']}\n" + "\n".join(f"  {j}) {c}" for j, c in enumerate(q["choices"]))
                          for i, q in enumerate(batch))
    context = "Choose the word or phrase that best completes each sentence."
    res = await llm.ask_json(prompts.SOLVER_SYSTEM, f"{context}\n\nQuestions:\n{listing}", Solved, thinking="LOW")
    answers = [*res.answers, *[-1] * len(batch)]
    return [{"ok": 0 <= a < 4 and q["choices"][a] == q["answer"], "item": q["question"],
             "got": q["choices"][a] if 0 <= a < 4 else "(답 없음)", "want": q["answer"]} for q, a in zip(batch, answers)]


async def _correct(s: dict) -> list[dict]:
    res = await llm.ask_json(prompts.CORRECT_SYSTEM, f"Conversation context: (none)\nLearner's sentence: {s['text']}", Correction)
    return [{"ok": grade_sentence(s, res.is_natural, res.corrected), "item": s["text"],
             "got": ("그대로 둠: " if res.is_natural else "고침: ") + res.corrected, "want": s["fixed"] or "그대로 두기"}]


async def _write(level: str) -> list[dict]:
    task = prompts.PART5.format(count=5) + f" Difficulty: {prompts.DIFFICULTY[level]}." + prompts.KEY_WORD
    res = await llm.ask_json(prompts.WRITER_SYSTEM, task, ToeicSet, thinking="LOW")
    qs = res.questions[:5]
    rows = [{"ok": not (why := question_problem(q)), "item": q.question, "got": why or "쓸 수 있음", "want": "쓸 수 있음",
             "detail": q.model_dump()} for q in qs]
    return rows + [{"ok": False, "item": "(문제 없음)", "got": "개수 부족", "want": "5문제"}] * (5 - len(qs))


async def evaluate(parallel: int = 3) -> dict:
    """서버 혼잡·한도 때문에 답을 못 받은 것은 오답이 아니라 errors로 따로 센다"""
    gate = asyncio.Semaphore(parallel)
    jobs = [("solve", _solve(i)) for i in range(0, len(QUESTIONS), 10)]
    jobs += [("correct", _correct(s)) for s in SENTENCES]
    jobs += [("write", _write(lv)) for lv in ("basic", "intermediate", "advanced")]
    result = {p: {"ok": 0, "total": 0, "errors": 0, "rows": []} for p in PARTS}

    async def one(part, coro):
        async with gate:
            try:
                return part, await coro, ""
            except HTTPException as e:
                return part, [], str(e.detail)

    began = time.monotonic()
    for part, rows, error in await asyncio.gather(*(one(*j) for j in jobs)):
        r = result[part]
        r["rows"] += rows
        r["ok"] += sum(x["ok"] for x in rows)
        r["total"] += len(rows)
        if error:
            r["errors"] += 1
            r["rows"].append({"error": error})
    result["seconds"] = round(time.monotonic() - began)
    return result


def save(name: str, result: dict, folder: Path = RESULTS) -> Path:
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / (re.sub(r"[^\w.\-]+", "_", name) + ".json")
    path.write_text(json.dumps({"name": name, **result}, ensure_ascii=False, indent=1), encoding="utf-8")
    return path


def compare(folder: Path = RESULTS) -> str:
    lines = [f"{'AI':<32}" + "".join(f"{label:>12}" for label in PARTS.values()) + "   걸린 시간"]
    for f in sorted(folder.glob("*.json")):
        r = json.loads(f.read_text(encoding="utf-8"))
        cells = [f"{round(100 * r[p]['ok'] / r[p]['total'])}%" if r[p]["total"] else "-" for p in PARTS]
        failed = sum(r[p]["errors"] for p in PARTS)
        lines.append(f"{r['name']:<32}" + "".join(f"{c:>13}" for c in cells) + f"   {r['seconds']}초" + (f"  ⚠️ 응답 실패 {failed}번" if failed else ""))
    return "\n".join(lines)


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    key, model = os.environ.get("EVAL_KEY", "").strip(), os.environ.get("EVAL_MODEL", "").strip()
    p = llm.provider_of(key)
    if model:
        p.models = [(model, model), *p.models]
        p.models_to_try = lambda choice: [model]
    llm.user_key.set(key)
    try:
        p, _, models = llm.connect()
        name = model or f"{p.label} {models[0]}"
    except HTTPException as e:
        sys.exit(f"{e.detail}\n이 채점기는 환경 변수 EVAL_KEY(또는 GEMINI_API_KEY)의 키를 써요.")
    print(f"{name} 채점 중… (AI를 {len(QUESTIONS) // 10 + len(SENTENCES) + 3}번 불러요)")
    result = asyncio.run(evaluate())
    path = save(name, result)
    for part, label in PARTS.items():
        for row in result[part]["rows"]:
            if row.get("error"):
                print(f"  [{label}] 응답 실패: {row['error']}")
            elif not row["ok"]:
                print(f"  [{label}] {row['item']}\n         답: {row['got']} / 정답: {row['want']}")
    print(f"\n{compare()}\n\n자세한 결과: {path}")


if __name__ == "__main__":
    main()
