"""English Hub - AI 영어 학습 웹 앱 (FastAPI + Google Gemini)

실행: uv run uvicorn app.main:app --reload
"""

from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app import llm
from app.routers import coach, conversation, reading, toeic, vocabulary

STATIC = Path(__file__).resolve().parent.parent / "static"

app = FastAPI(title="English Hub", version="3.5.0",
              description="토익 · 회화 · 영문 해석 · 단어를 AI로 공부하는 웹 앱")
for r in (conversation.router, reading.router, toeic.router, vocabulary.router, coach.router):
    app.include_router(r)


class UserKeyMiddleware:
    """X-Gemini-Key 헤더를 이 요청 동안만 llm.user_key에 넣는다.
    순수 ASGI 미들웨어라서 스트리밍 응답이 끝날 때까지 값이 유지된다. 키는 저장·기록하지 않는다."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        raw = dict(scope.get("headers") or []).get(b"x-gemini-key", b"").decode("latin-1").strip()
        if raw and not llm.valid_key_format(raw):
            resp = JSONResponse({"detail": "Gemini 키 모양이 올바르지 않아요. Google AI Studio에서 복사한 키 전체를 그대로 붙여 넣어 주세요."}, 400)
            return await resp(scope, receive, send)
        token = llm.user_key.set(raw)
        try:
            await self.app(scope, receive, send)
        finally:
            llm.user_key.reset(token)


app.add_middleware(UserKeyMiddleware)


@app.get("/api/health")
async def health():
    """프론트엔드가 시작할 때 AI를 쓸 수 있는지 확인한다. ai_ready = 서버 키로 바로 쓸 수 있음"""
    return {"ok": True, "ai_ready": llm.has_key(), "user_key": True, "models": llm.MODELS}


@app.post("/api/key-check")
async def key_check():
    """설정에서 넣은 내 키가 동작하는지 확인한다."""
    if not llm.user_key.get():
        raise HTTPException(400, "확인할 키가 없어요.")
    await llm.check_key()
    return {"ok": True}


NO_CACHE = {"Cache-Control": "no-cache"}  # 저장은 하되 쓰기 전에 바뀌었는지 확인한다. 없으면 브라우저가 며칠씩 옛 파일을 쓸 수 있다


class AppFiles(StaticFiles):
    def file_response(self, *args, **kwargs):
        res = super().file_response(*args, **kwargs)
        res.headers.update(NO_CACHE)
        return res


app.mount("/static", AppFiles(directory=STATIC), name="static")


@app.get("/", include_in_schema=False)
async def index():
    return FileResponse(STATIC / "index.html", headers=NO_CACHE)


# PWA: 서비스 워커는 사이트 전체(/)를 다루도록 루트 경로에서 내보낸다
@app.get("/sw.js", include_in_schema=False)
async def service_worker():
    return FileResponse(STATIC / "sw.js", media_type="text/javascript",
                        headers={**NO_CACHE, "Service-Worker-Allowed": "/"})


@app.get("/manifest.webmanifest", include_in_schema=False)
async def manifest():
    return FileResponse(STATIC / "manifest.webmanifest", media_type="application/manifest+json")
