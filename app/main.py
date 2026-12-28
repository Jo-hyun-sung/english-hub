"""English Hub - AI 영어 학습 웹 앱 (FastAPI + Google Gemini)

실행: uv run uvicorn app.main:app --reload
"""

from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app import llm
from app.routers import coach, conversation, reading, toeic, vocabulary

STATIC = Path(__file__).resolve().parent.parent / "static"

app = FastAPI(title="English Hub", version="3.3.0",
              description="토익 · 회화 · 영문 해석 · 단어를 AI로 공부하는 웹 앱")
for r in (conversation.router, reading.router, toeic.router, vocabulary.router, coach.router):
    app.include_router(r)


@app.get("/api/health")
async def health():
    """프론트엔드가 시작할 때 AI를 쓸 수 있는지 확인한다."""
    return {"ok": True, "ai_ready": llm.has_key(), "models": llm.MODELS}


app.mount("/static", StaticFiles(directory=STATIC), name="static")


@app.get("/", include_in_schema=False)
async def index():
    return FileResponse(STATIC / "index.html")


# PWA: 서비스 워커는 사이트 전체(/)를 다루도록 루트 경로에서 내보낸다
@app.get("/sw.js", include_in_schema=False)
async def service_worker():
    return FileResponse(STATIC / "sw.js", media_type="text/javascript",
                        headers={"Cache-Control": "no-cache", "Service-Worker-Allowed": "/"})


@app.get("/manifest.webmanifest", include_in_schema=False)
async def manifest():
    return FileResponse(STATIC / "manifest.webmanifest", media_type="application/manifest+json")
