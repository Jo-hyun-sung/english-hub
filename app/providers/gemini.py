"""Google Gemini. 무료 티어 모델을 순서대로 시도한다 (혼잡 503 / 한도 429 / 없음 404 / 시간 초과 → 다음 모델)."""

import os

from fastapi import HTTPException
from google import genai
from google.genai import errors, types
from pydantic import ValidationError

from app.providers.base import Provider

DEFAULT_MODELS = "gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.5-flash"
MODELS = [m.strip() for m in os.environ.get("GEMINI_MODEL", DEFAULT_MODELS).split(",") if m.strip()]
RETRY_CODES = {404, 429, 500, 502, 503, 504}
TIMEOUT_MS = 30_000


def _thinking_unsupported(e: Exception) -> bool:
    return isinstance(e, errors.APIError) and e.code == 400 and "think" in (e.message or "").lower()


def _config(system: str, thinking: str | None, **kw) -> types.GenerateContentConfig:
    """thinking: 'MINIMAL'(가장 빠름) / 'LOW' / None(모델 기본값)"""
    if thinking:
        kw["thinking_config"] = types.ThinkingConfig(thinking_level=thinking)
    return types.GenerateContentConfig(system_instruction=system, **kw)


class Gemini(Provider):
    id = "gemini"
    label = "Gemini"

    def models_to_try(self, choice):
        return MODELS

    def make_client(self, key):
        """key가 비어 있으면 서버 환경 변수의 키를 쓴다"""
        return genai.Client(api_key=key or None, http_options=types.HttpOptions(timeout=TIMEOUT_MS))

    async def check(self, client, model):
        await client.aio.models.get(model=model)

    async def ask(self, client, model, system, prompt, schema, thinking, images):
        contents = [*(types.Part.from_bytes(data=b, mime_type=m) for b, m in images), prompt] if images else prompt
        json_kw = dict(response_mime_type="application/json", response_schema=schema)
        try:
            resp = await client.aio.models.generate_content(model=model, contents=contents, config=_config(system, thinking, **json_kw))
        except Exception as e:
            if not _thinking_unsupported(e):
                raise
            resp = await client.aio.models.generate_content(  # 생각 수준 설정을 모르는 모델
                model=model, contents=contents, config=_config(system, None, **json_kw))
        if resp.parsed is not None or not resp.text:
            return resp.parsed
        try:
            return schema.model_validate_json(resp.text)
        except ValidationError:
            return None

    async def stream(self, client, model, system, messages):
        contents = [types.Content(role="model" if m["role"] == "assistant" else "user", parts=[types.Part(text=m["content"])])
                    for m in messages]
        async for chunk in await client.aio.models.generate_content_stream(model=model, contents=contents, config=_config(system, "MINIMAL")):
            if chunk.text:
                yield chunk.text

    def retryable(self, e):
        if isinstance(e, errors.APIError):
            return e.code in RETRY_CODES
        return "timeout" in type(e).__name__.lower() or "timed out" in str(e).lower()

    def to_http(self, e):
        if isinstance(e, errors.APIError):
            code, msg = e.code, e.message or str(e)
            if code in (401, 403) or "API key" in msg or "API_KEY" in msg:
                return HTTPException(401, "Gemini API 키가 올바르지 않아요. 설정 → AI 연결에서 키를 다시 확인해 주세요.")
            if code == 429:
                return HTTPException(429, "무료 사용량 한도에 도달했습니다. 1분 뒤에 다시 시도하거나, 하루 한도라면 내일 다시 시도하세요.")
            if code == 404:
                return HTTPException(404, f"모델({', '.join(MODELS)})을 찾을 수 없습니다. scripts/check_models.py로 확인해 GEMINI_MODEL을 설정하세요.")
            if code and code >= 500:
                return HTTPException(503, "Gemini 서버가 혼잡합니다. 잠시 후 다시 시도하세요.")
            return HTTPException(400, f"요청 오류: {msg}")
        if "timeout" in type(e).__name__.lower():
            return HTTPException(504, "AI 응답이 너무 오래 걸립니다. 다시 시도하세요.")
        return HTTPException(500, f"알 수 없는 오류: {e}")
