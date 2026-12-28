"""🧭 코치: 약점 맞춤 주간 플랜 · ✍️ 영작 과제와 첨삭"""

from fastapi import APIRouter, HTTPException

from app import llm, prompts
from app.schemas import (GrammarCheck, GrammarCheckRequest, PlanRequest, PlanTask, WeeklyPlan, WritingReview, WritingReviewRequest, WritingTask,
                         WritingTaskRequest)

router = APIRouter(prefix="/api", tags=["coach"])

# 프론트가 바로 실행할 수 있는 범위로 맞춘다
PARTS = {"rc": {"5", "6", "7"}, "lc": {"1", "2", "3", "4"}}
DEFAULT_PART = {"rc": "5", "lc": "2"}
MAX_COUNT = {"words": 30, "review": 50, "grammar": 1, "rc": 10, "lc": 10, "dictation": 10, "speaking": 20,
             "reading": 3, "writing": 1, "pronunciation": 10}


def _clean_task(t: PlanTask) -> PlanTask:
    if t.kind in PARTS:
        t.part = t.part.strip().lower().removeprefix("part").strip()
        if t.part not in PARTS[t.kind]:
            t.part = DEFAULT_PART[t.kind]
    else:
        t.part = ""
    t.count = max(1, min(t.count or 1, MAX_COUNT[t.kind]))
    t.focus = t.focus.strip()[:40] if t.kind == "rc" else ""
    return t


@router.post("/weekly-plan", response_model=WeeklyPlan)
async def weekly_plan(req: PlanRequest):
    stats = req.model_dump_json(exclude_none=True)
    plan = await llm.ask_json(prompts.PLAN_SYSTEM, f"Learner statistics (JSON):\n{stats}", WeeklyPlan, thinking="LOW")
    days = [d for d in plan.days if d.tasks][:7]
    if len(days) < 3:
        raise HTTPException(502, "플랜을 만들지 못했어요. 다시 시도하세요.")
    for i, d in enumerate(days):
        d.day_ko = f"{i + 1}일차"
        d.tasks = [_clean_task(t) for t in d.tasks][:4]
    plan.days = days
    plan.focus = plan.focus[:3]
    return plan


@router.post("/writing-task", response_model=WritingTask)
async def writing_task(req: WritingTaskRequest):
    words = f" Naturally invite the use of some of these words: {', '.join(req.words)}." if req.words else ""
    if req.grammar:
        words += (f" The task must make the learner use this grammar several times: {req.grammar}."
                  " Mention it in one of the tips_ko.")
    task = await llm.ask_json(
        prompts.WRITING_TASK_SYSTEM,
        f"Create {prompts.WRITING_TYPES[req.type]}. Level: {prompts.READING_LEVEL[req.level]}.{words}",
        WritingTask,
    )
    task.min_words = max(10, min(task.min_words, 300))
    task.max_words = max(task.min_words + 10, min(task.max_words, 400))
    return task


@router.post("/writing-review", response_model=WritingReview)
async def writing_review(req: WritingReviewRequest):
    if len(req.text.split()) < 3:
        raise HTTPException(422, "세 단어 이상 써 주세요.")
    task = req.task or prompts.WRITING_TYPES["free"]
    review = await llm.ask_json(
        prompts.WRITING_REVIEW_SYSTEM,
        f"Level: {prompts.READING_LEVEL[req.level]}\nTask:\n{task}\n\nLearner's text:\n{req.text}",
        WritingReview, thinking="LOW",
    )
    review.issues = review.issues[:6]
    review.upgrades = review.upgrades[:4]
    return review


@router.post("/grammar-check", response_model=GrammarCheck)
async def grammar_check(req: GrammarCheckRequest):
    """문법 레슨 '써 보기': 한국어 뜻을 보고 쓴 영어 문장을 레슨 문법 중심으로 확인한다."""
    listing = "\n\n".join(
        f"{i + 1}. Korean: {it.ko}\n   Learner: {it.answer}\n   Model answer: {it.model or '(none)'}"
        for i, it in enumerate(req.items)
    )
    res = await llm.ask_json(
        prompts.GRAMMAR_CHECK_SYSTEM,
        f"Lesson: {req.lesson}\nKey point: {req.point}\n\n{listing}",
        GrammarCheck,
    )
    if len(res.results) != len(req.items):
        raise HTTPException(502, "확인 결과를 받지 못했어요. 다시 시도하세요.")
    return res
