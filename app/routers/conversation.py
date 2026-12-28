"""🗣️ 회화: 롤플레이 대화(스트리밍) + 문장 교정"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from google.genai import types

from app import llm, prompts
from app.schemas import ChatRequest, ChatReview, ChatReviewRequest, Correction, CorrectRequest

router = APIRouter(prefix="/api", tags=["conversation"])


@router.post("/chat")
async def chat(req: ChatRequest):
    system = prompts.CHAT_SYSTEM.format(scenario=req.scenario, level=req.level)
    if req.target_words:
        system += prompts.CHAT_TARGET_WORDS.format(words=", ".join(req.target_words[:10]))
    # 대화는 AI의 첫 대사로 시작하므로 맨 앞에 시작 요청을 붙인다
    contents = [types.Content(role="user", parts=[types.Part(text="(Start the conversation with your first line.)")])]
    contents += [
        types.Content(role="model" if m.role == "assistant" else "user", parts=[types.Part(text=m.content)])
        for m in req.messages
    ]
    return StreamingResponse(llm.stream_text(system, contents), media_type="text/plain; charset=utf-8")


@router.post("/correct", response_model=Correction)
async def correct(req: CorrectRequest):
    return await llm.ask_json(
        prompts.CORRECT_SYSTEM,
        f"Conversation context: {req.context or '(none)'}\nLearner's sentence: {req.sentence}",
        Correction,
    )


@router.post("/chat-review", response_model=ChatReview)
async def chat_review(req: ChatReviewRequest):
    if not any(m.role == "user" for m in req.messages):
        raise HTTPException(422, "학습자가 말한 문장이 없어요.")
    transcript = "\n".join(f"{'LEARNER' if m.role == 'user' else 'PARTNER'}: {m.content}" for m in req.messages)
    review = await llm.ask_json(
        prompts.CHAT_REVIEW_SYSTEM,
        f"Situation: {req.scenario}\nLevel: {req.level}\n"
        f"Target words: {', '.join(req.target_words[:10]) or '(none)'}\n\nConversation:\n{transcript}",
        ChatReview,
        thinking="LOW",
    )
    # 목표 단어는 모델 판단 대신 실제 문장에서 다시 확인한다
    said = " ".join(m.content.lower() for m in req.messages if m.role == "user")
    review.words_used = [w for w in req.target_words if w.lower() in said]
    return review
