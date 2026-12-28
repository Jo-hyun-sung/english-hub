"""📝 토익: RC Part 5·6·7 / 🎧 LC Part 2·3·4 / 받아쓰기

LC 음성은 서버가 만들지 않는다. AI가 대본을 만들고 브라우저(Web Speech API)가 화자별 목소리로 읽는다.
"""

from fastapi import APIRouter, HTTPException

from app import llm, prompts
from app.schemas import (DictationRequest, DictationSet, Part2Request, Part2Set, TalkRequest, TalkResponse,
                         ToeicQuestion, ToeicRequest, ToeicSet)
from app.verify import verify_answers, well_formed

router = APIRouter(prefix="/api", tags=["toeic"])

FAILED = "문제 생성에 실패했습니다. 다시 시도하세요."


@router.post("/toeic", response_model=ToeicSet)
async def toeic_rc(req: ToeicRequest):
    count = max(1, min(req.count, 10))
    task = {"5": prompts.PART5.format(count=count), "6": prompts.PART6,
            "7": prompts.PART7.format(count=min(count, 5))}[req.part]
    task += f" Difficulty: {prompts.DIFFICULTY[req.level]}."
    if req.focus:
        task += f" Focus especially on: {req.focus}."
    data = await llm.ask_json(prompts.WRITER_SYSTEM, task, ToeicSet, thinking="LOW")
    data.questions = well_formed(data.questions)
    if req.part == "5":
        data.passage = ""
    if not data.questions:
        raise HTTPException(502, FAILED)
    data.verified = False
    if req.verify:
        context = f"Passage:\n{data.passage}" if data.passage else "Choose the word or phrase that best completes each sentence."
        data.questions, data.verified = await verify_answers(context, data.questions)
    return data


@router.post("/lc/part2", response_model=Part2Set)
async def lc_part2(req: Part2Request):
    count = max(1, min(req.count, 10))
    data = await llm.ask_json(
        prompts.WRITER_SYSTEM,
        prompts.PART2.format(count=count) + f"Difficulty: {prompts.DIFFICULTY[req.level]}.",
        Part2Set,
        thinking="LOW",
    )
    items = [i for i in data.items if len(i.choices) == 3 and 0 <= i.answer_index < 3]
    if not items:
        raise HTTPException(502, FAILED)
    verified = False
    if req.verify:
        qs = [ToeicQuestion(question=f'Speaker says: "{i.question}" Best response?', choices=i.choices,
                            answer_index=i.answer_index, category=i.category, explanation_ko="") for i in items]
        kept, verified = await verify_answers("TOEIC Part 2: choose the best response.", qs, 3)
        keep = {q.question for q in kept}
        items = [i for i, q in zip(items, qs) if q.question in keep]
    return Part2Set(items=items, verified=verified)


@router.post("/lc/talk", response_model=TalkResponse)
async def lc_talk(req: TalkRequest):
    n = max(1, min(req.sets, 3))
    kind = prompts.PART3 if req.part == "3" else prompts.PART4
    data = await llm.ask_json(
        prompts.WRITER_SYSTEM,
        prompts.TALK.format(n=n, kind=kind) + f" Difficulty: {prompts.DIFFICULTY[req.level]}.",
        TalkResponse,
        thinking="LOW",
    )
    sets, all_verified = [], req.verify
    for t in data.sets:
        t.questions = well_formed(t.questions)
        if not (t.lines and t.questions):
            continue
        if req.verify:
            script = "\n".join(f"{l.speaker}: {l.text}" for l in t.lines)
            t.questions, ok = await verify_answers(f"Listening script:\n{script}", t.questions)
            all_verified = all_verified and ok
        sets.append(t)
    if not sets:
        raise HTTPException(502, FAILED)
    return TalkResponse(sets=sets, verified=all_verified)


@router.post("/dictation", response_model=DictationSet)
async def dictation(req: DictationRequest):
    count = max(1, min(req.count, 10))
    use = f" Use these words where natural (one per sentence): {', '.join(req.words[:count])}." if req.words else ""
    return await llm.ask_json(
        prompts.DICTATION_SYSTEM,
        f"Write {count} natural sentences (8-16 words) like those heard in TOEIC Parts 2-4, with their "
        f"Korean translations. Level: {prompts.READING_LEVEL[req.level]}. Avoid digits; write numbers as words.{use}",
        DictationSet,
    )
