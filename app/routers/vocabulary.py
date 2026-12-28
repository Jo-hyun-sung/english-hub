"""📚 단어: 사전 찾기 · 오늘의 단어"""

from fastapi import APIRouter, HTTPException

from app import llm, prompts
from app.schemas import DailyRequest, DailySet, WordInfo, WordRequest

router = APIRouter(prefix="/api", tags=["vocabulary"])


@router.post("/word", response_model=WordInfo)
async def word(req: WordRequest):
    return await llm.ask_json(
        prompts.WORD_SYSTEM, f"Word or phrase: {req.word}\nContext: {req.context or '(none)'}", WordInfo)


@router.post("/daily-words", response_model=DailySet)
async def daily_words(req: DailyRequest):
    count = max(3, min(req.count, 30))
    exclude = ", ".join(req.exclude[-300:]) or "(none)"
    data = await llm.ask_json(
        prompts.DAILY_SYSTEM,
        f"Give exactly {count} {prompts.VOCAB_TOPIC[req.topic]}, level: {prompts.VOCAB_LEVEL[req.level]}.\n"
        f"Exclude these already-learned words: {exclude}",
        DailySet,
    )
    seen, words = {w.lower() for w in req.exclude}, []
    for w in data.words:  # AI가 제외 단어나 중복을 섞어 보내도 걸러 낸다
        if w.word.lower() not in seen:
            seen.add(w.word.lower())
            words.append(w)
    if not words:
        raise HTTPException(502, "단어를 받지 못했습니다. 다시 시도하세요.")
    return DailySet(words=words[:count])
