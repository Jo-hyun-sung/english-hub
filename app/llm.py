"""Gemini 호출 계층.

- 무료 티어 모델을 순서대로 시도한다 (혼잡 503 / 한도 429 / 없음 404 / 시간 초과 → 다음 모델).
- 응답은 Pydantic 스키마로 강제한다 (structured output).
- 라우터는 `llm.ask_json(...)` 처럼 모듈을 통해 부른다 → 테스트에서 가짜 함수로 바꿔 끼울 수 있다.
"""

import hashlib
import os
import re
from collections import OrderedDict
from collections.abc import AsyncIterator, Sequence
from contextvars import ContextVar
from typing import TypeVar

from fastapi import HTTPException
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, ValidationError

DEFAULT_MODELS = "gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.5-flash"
MODELS = [m.strip() for m in os.environ.get("GEMINI_MODEL", DEFAULT_MODELS).split(",") if m.strip()]
RETRY_CODES = {404, 429, 500, 502, 503, 504}
TIMEOUT_MS = 30_000

NO_KEY = ("AI 기능을 쓰려면 Gemini 무료 키가 필요해요. 설정 → AI 연결에서 내 키를 넣어 주세요. "
          "키 없이도 문법 레슨, 토익 필수 단어, 단어 복습은 쓸 수 있어요.")

T = TypeVar("T", bound=BaseModel)

# 🔑 키 두 종류
# - 서버 키: 환경 변수 GEMINI_API_KEY (내 컴퓨터에서 혼자 쓸 때)
# - 사용자 키: 요청 헤더 X-Gemini-Key (여럿이 쓸 때 각자 자기 무료 키로). 저장하거나 기록하지 않는다.
# REQUIRE_USER_KEY=1 이면 서버 키를 쓰지 않는다 (공개 배포에서 내 키 사용량이 바닥나지 않게).
user_key: ContextVar[str] = ContextVar("user_key", default="")
# 키 형식은 바뀔 수 있다(AIza… 외에 점이 들어간 새 형식도 있음): 헤더에 안전한 문자와 길이만 확인한다
KEY_PATTERN = re.compile(r"^[A-Za-z0-9._\-]{20,200}$")
_server_client: genai.Client | None = None
_user_clients: "OrderedDict[str, genai.Client]" = OrderedDict()
MAX_USER_CLIENTS = 64


def server_key_allowed() -> bool:
    return os.environ.get("REQUIRE_USER_KEY", "").strip() not in ("1", "true", "yes")


def has_key() -> bool:
    """서버 키로 AI를 쓸 수 있는가 (사용자 키는 요청마다 따로 온다)"""
    return server_key_allowed() and bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"))


def valid_key_format(key: str) -> bool:
    return bool(KEY_PATTERN.match(key))


def _client_for_user(key: str) -> genai.Client:
    h = hashlib.sha256(key.encode()).hexdigest()  # 키 자체를 사전 키로 두지 않는다
    c = _user_clients.get(h)
    if c is None:
        c = genai.Client(api_key=key, http_options=types.HttpOptions(timeout=TIMEOUT_MS))
        _user_clients[h] = c
        while len(_user_clients) > MAX_USER_CLIENTS:
            _user_clients.popitem(last=False)
    else:
        _user_clients.move_to_end(h)
    return c


def client() -> genai.Client:
    """사용자 키가 있으면 그 키로, 없으면 서버 키로. 키가 없어도 서버는 뜨도록 첫 요청 때 만든다."""
    global _server_client
    key = user_key.get()
    if key:
        return _client_for_user(key)
    if not has_key():
        raise HTTPException(401, NO_KEY)
    if _server_client is None:
        _server_client = genai.Client(http_options=types.HttpOptions(timeout=TIMEOUT_MS))
    return _server_client


async def check_key() -> None:
    """지금 요청의 키가 동작하는지 가볍게 확인한다 (모델 정보 조회: 생성 한도를 쓰지 않음)"""
    try:
        await client().aio.models.get(model=MODELS[0])
    except Exception as e:  # noqa: BLE001
        raise to_http(e) from None


def _retryable(e: Exception) -> bool:
    if isinstance(e, errors.APIError):
        return e.code in RETRY_CODES
    return "timeout" in type(e).__name__.lower() or "timed out" in str(e).lower()


def _thinking_unsupported(e: Exception) -> bool:
    return isinstance(e, errors.APIError) and e.code == 400 and "think" in (e.message or "").lower()


def _config(system: str, thinking: str | None, **kw) -> types.GenerateContentConfig:
    """thinking: 'MINIMAL'(가장 빠름) / 'LOW' / None(모델 기본값)"""
    if thinking:
        kw["thinking_config"] = types.ThinkingConfig(thinking_level=thinking)
    return types.GenerateContentConfig(system_instruction=system, **kw)


def to_http(e: Exception) -> HTTPException:
    """Gemini 오류를 사용자에게 보여 줄 한국어 메시지로 바꾼다."""
    if isinstance(e, HTTPException):
        return e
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


async def ask_json(system: str, prompt: str, schema: type[T], thinking: str | None = "MINIMAL",
                   images: Sequence[tuple[bytes, str]] = ()) -> T:
    """구조화된 JSON 응답을 받아 Pydantic 객체로 돌려준다. images=[(바이트, MIME)]를 주면 사진도 함께 보낸다."""
    c = client()
    if images:
        prompt = [*(types.Part.from_bytes(data=b, mime_type=m) for b, m in images), prompt]
    json_kw = dict(response_mime_type="application/json", response_schema=schema)
    resp = None
    for i, model in enumerate(MODELS):
        try:
            try:
                resp = await c.aio.models.generate_content(
                    model=model, contents=prompt, config=_config(system, thinking, **json_kw))
            except Exception as e:
                if not _thinking_unsupported(e):
                    raise
                resp = await c.aio.models.generate_content(  # 생각 수준 설정을 모르는 모델
                    model=model, contents=prompt, config=_config(system, None, **json_kw))
            break
        except Exception as e:
            if _retryable(e) and i < len(MODELS) - 1:
                continue
            raise to_http(e)
    parsed = resp.parsed if resp else None
    if parsed is None and resp is not None and resp.text:
        try:
            parsed = schema.model_validate_json(resp.text)
        except ValidationError:
            parsed = None
    if parsed is None:
        raise HTTPException(502, "AI 응답을 읽지 못했습니다 (안전 필터 또는 형식 오류). 다시 시도하세요.")
    return parsed


async def stream_text(system: str, contents: list[types.Content]) -> AsyncIterator[str]:
    """텍스트를 조각조각 흘려보낸다. 첫 조각을 보내기 전에 실패하면 다음 모델로 넘어간다.
    오류는 예외 대신 '⚠️ 메시지' 조각으로 보낸다 (스트림이 이미 시작됐을 수 있으므로)."""
    try:
        c = client()
    except HTTPException as e:
        yield f"⚠️ {e.detail}"
        return
    config = _config(system, "MINIMAL")
    for i, model in enumerate(MODELS):
        sent = False
        try:
            stream = await c.aio.models.generate_content_stream(model=model, contents=contents, config=config)
            async for chunk in stream:
                if chunk.text:
                    sent = True
                    yield chunk.text
            return
        except Exception as e:
            if not sent and _retryable(e) and i < len(MODELS) - 1:
                continue
            yield f"\n\n⚠️ {to_http(e).detail}"
            return
