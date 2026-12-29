"""📚 단어: 사전 찾기 · 오늘의 단어"""

import re

from fastapi import APIRouter, HTTPException

from app import llm, prompts
from app.schemas import DailyRequest, DailySet, TextWordsRequest, WordInfo, WordRequest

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


def _in_text(word: str, text: str) -> bool:
    """AI가 고른 단어가 정말 글에 있는지 (복수형·과거형 정도의 변화는 허용)"""
    w = word.lower().strip()
    if not w:
        return False
    if w in text:
        return True
    stem = re.sub(r"(ies|es|s|ed|ing|e|y)$", "", w)
    return len(stem) >= 4 and re.search(rf"\b{re.escape(stem)}", text) is not None


@router.post("/text-words", response_model=DailySet)
async def text_words(req: TextWordsRequest):
    """📥 가져온 글에서 외울 단어를 고른다. 글에 없는 단어는 버린다."""
    exclude = ", ".join(req.exclude[-300:]) or "(none)"
    data = await llm.ask_json(
        prompts.TEXT_WORDS_SYSTEM,
        f"Pick {req.count + 3} words, level: {prompts.VOCAB_LEVEL[req.level]}.\n"
        f"Skip these words the learner already has: {exclude}\n\nText:\n{req.text}",
        DailySet,
    )
    text = req.text.lower()
    seen, words = {w.lower() for w in req.exclude}, []
    for w in data.words:
        if w.word.lower() not in seen and _in_text(w.word, text):
            seen.add(w.word.lower())
            words.append(w)
    if not words:
        raise HTTPException(502, "이 글에서 고를 만한 단어를 찾지 못했어요. 다시 시도하거나 더 긴 글을 넣어 보세요.")
    return DailySet(words=words[: req.count])
