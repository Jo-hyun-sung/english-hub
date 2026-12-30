"""AI가 만든 문제의 정답 검증.

문제를 만든 호출과 별개의 호출이 같은 문제를 직접 풀어 보고, 두 답이 일치하는 문제만 남긴다.
일치율이 절반 미만이면 검증 자체를 믿기 어려우므로 원래 문제를 그대로 돌려준다(verified=False).
"""

from fastapi import HTTPException

from app import llm, prompts
from app.schemas import Solved, ToeicQuestion


async def verify_answers(context: str, qs: list[ToeicQuestion], n_choices: int = 4) -> tuple[list[ToeicQuestion], bool]:
    if not qs:
        return qs, False
    listing = "\n\n".join(
        f"Q{i + 1}. {q.question}\n" + "\n".join(f"  {j}) {c}" for j, c in enumerate(q.choices))
        for i, q in enumerate(qs)
    )
    try:
        solved = await llm.ask_json(prompts.SOLVER_SYSTEM, f"{context}\n\nQuestions:\n{listing}", Solved, thinking="LOW")
    except HTTPException:
        return qs, False
    if len(solved.answers) != len(qs):
        return qs, False
    agreed = [q for q, a in zip(qs, solved.answers) if a == q.answer_index]
    if len(agreed) * 2 < len(qs):
        return qs, False
    return agreed, True


def well_formed(qs: list[ToeicQuestion], n_choices: int = 4) -> list[ToeicQuestion]:
    """보기 개수와 정답 번호가 올바르고, 보기가 서로 다른 문제만 남긴다."""
    return [q for q in qs if len({c.strip().lower() for c in q.choices}) == len(q.choices) == n_choices and 0 <= q.answer_index < n_choices]
