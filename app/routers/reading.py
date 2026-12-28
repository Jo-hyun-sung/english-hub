"""📖 영문 해석: 구조 분석 · 지문 생성 · 번역 채점"""

from fastapi import APIRouter

from app import llm, prompts
from app.schemas import Analysis, AnalyzeRequest, Grade, GradeRequest, Passage, PassageRequest

router = APIRouter(prefix="/api", tags=["reading"])


@router.post("/analyze", response_model=Analysis)
async def analyze(req: AnalyzeRequest):
    return await llm.ask_json(prompts.ANALYZE_SYSTEM, req.text, Analysis, thinking="LOW")


@router.post("/reading-passage", response_model=Passage)
async def reading_passage(req: PassageRequest):
    use = f" Naturally use these words: {', '.join(req.words[:10])}." if req.words else ""
    if req.grammar:
        use += (f" This passage is reading practice for a grammar lesson: {req.grammar}. Use that grammar "
                "clearly in at least 3 sentences, keeping the rest simple.")
    return await llm.ask_json(
        "You write short reading passages for Korean learners of English.",
        f"Write a {prompts.PASSAGE_KIND[req.kind]} of 70-120 words in 4-6 sentences. "
        f"Level: {prompts.READING_LEVEL[req.level]}.{use}",
        Passage,
    )


@router.post("/grade", response_model=Grade)
async def grade(req: GradeRequest):
    return await llm.ask_json(
        prompts.GRADE_SYSTEM,
        f"English:\n{req.text}\n\nStudent translation:\n{req.user_translation}",
        Grade,
        thinking="LOW",
    )
