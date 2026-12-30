"""AI 호출 창구. 라우터는 `llm.ask_json(...)`, `llm.stream_text(...)`만 부른다 (테스트에서 가짜로 바꿔 끼울 수 있다).

- 어느 회사(Gemini · Claude · ChatGPT · OpenRouter)로 보낼지는 키 모양으로 정한다 → app/providers/
- 응답은 Pydantic 스키마로 강제한다 (structured output).
"""

import hashlib
import os
import re
from collections import OrderedDict
from collections.abc import AsyncIterator
from contextvars import ContextVar
from typing import Any, TypeVar

from fastapi import HTTPException
from pydantic import BaseModel

from app.providers import PROVIDERS, Provider, strict_schema  # noqa: F401
from app.providers.base import Images
from app.providers.local import Local, local_url

NO_KEY = ("AI 기능을 쓰려면 AI 키가 필요해요 (Gemini는 무료). 설정 → AI 연결에서 내 키를 넣어 주세요. "
          "키 없이도 토익 문제 은행(전 파트), 모의고사, 문법 레슨, 필수 단어, 단어 복습은 쓸 수 있어요.")

T = TypeVar("T", bound=BaseModel)

# 🔑 키 두 종류
# - 서버 키: 환경 변수 GEMINI_API_KEY (내 컴퓨터에서 혼자 쓸 때). LOCAL_AI_URL이 있으면 키 대신 내 컴퓨터의 AI를 쓴다
# - 사용자 키: 요청 헤더 X-AI-Key (각자 자기 키로). 저장하거나 기록하지 않는다.
# REQUIRE_USER_KEY=1 이면 서버 키를 쓰지 않는다 (공개 배포에서 내 키 사용량이 바닥나지 않게).
user_key: ContextVar[str] = ContextVar("user_key", default="")
user_model: ContextVar[str] = ContextVar("user_model", default="")
# 키 형식은 바뀔 수 있다: 헤더에 안전한 문자와 길이만 확인한다
KEY_PATTERN = re.compile(r"^[A-Za-z0-9._\-]{20,300}$")
LOCAL = Local()
_server_client: Any = None
_user_clients: "OrderedDict[str, Any]" = OrderedDict()
MAX_USER_CLIENTS = 64


def server_key_allowed() -> bool:
    return os.environ.get("REQUIRE_USER_KEY", "").strip() not in ("1", "true", "yes")


def has_key() -> bool:
    """서버 키로 AI를 쓸 수 있는가 (사용자 키는 요청마다 따로 온다)"""
    return uses_local() or server_key_allowed() and bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"))


def uses_local() -> bool:
    """키 없는 요청을 내 컴퓨터의 AI로 보내는가"""
    return server_key_allowed() and bool(local_url())


def valid_key_format(key: str) -> bool:
    return bool(KEY_PATTERN.match(key))


def provider_of(key: str) -> Provider:
    """키 모양으로 회사를 정한다: sk-ant-… → Claude, sk-or-… → OpenRouter, sk-… → ChatGPT, 나머지 → Gemini.
    회사 이름을 따로 받지 않으므로 키가 엉뚱한 회사로 가지 않는다."""
    if key.startswith("sk-ant-"):
        return PROVIDERS["claude"]
    if key.startswith("sk-or-"):
        return PROVIDERS["openrouter"]
    return PROVIDERS["openai" if key.startswith("sk-") else "gemini"]


def _client_for_user(key: str) -> Any:
    h = hashlib.sha256(key.encode()).hexdigest()  # 키 자체를 사전 키로 두지 않는다
    c = _user_clients.get(h)
    if c is None:
        c = _user_clients[h] = provider_of(key).make_client(key)
        while len(_user_clients) > MAX_USER_CLIENTS:
            _user_clients.popitem(last=False)
    else:
        _user_clients.move_to_end(h)
    return c


def connect() -> tuple[Provider, Any, list[str]]:
    """이 요청에 쓸 (회사, 클라이언트, 시도할 모델들). 사용자 키가 있으면 그 키로, 없으면 서버 키로."""
    global _server_client
    key = user_key.get()
    p = provider_of(key)
    if key:
        c = _client_for_user(key)
    elif not has_key():
        raise HTTPException(401, NO_KEY)
    else:
        p = LOCAL if uses_local() else p
        c = _server_client = _server_client or p.make_client("")
    return p, c, p.models_to_try(user_model.get())


def provider_list() -> list[dict]:
    """화면의 AI 고르기에 보여 줄 회사와 모델"""
    return [{"id": p.id, "label": p.label, "models": [{"id": i, "label": t} for i, t in p.models]} for p in PROVIDERS.values()]


def to_http(e: Exception, provider: Provider = PROVIDERS["gemini"]) -> HTTPException:
    """AI 회사의 오류를 사용자에게 보여 줄 한국어 메시지로 바꾼다."""
    return e if isinstance(e, HTTPException) else provider.to_http(e)


async def check_key() -> None:
    """지금 요청의 키가 동작하는지 가볍게 확인한다 (생성 한도·요금을 쓰지 않음)"""
    p, c, models = connect()
    try:
        await p.check(c, models[0])
    except Exception as e:  # noqa: BLE001
        raise to_http(e, p) from None


async def ask_json(system: str, prompt: str, schema: type[T], thinking: str | None = "MINIMAL", images: Images = ()) -> T:
    """구조화된 JSON 응답을 받아 Pydantic 객체로 돌려준다. images=[(바이트, MIME)]를 주면 사진도 함께 보낸다."""
    p, c, models = connect()
    parsed = None
    for i, model in enumerate(models):
        try:
            parsed = await p.ask(c, model, system, prompt, schema, thinking, images)
            break
        except Exception as e:
            if p.retryable(e) and i < len(models) - 1:
                continue
            raise to_http(e, p) from None
    if parsed is None:
        raise HTTPException(502, "AI 응답을 읽지 못했습니다 (안전 필터 또는 형식 오류). 다시 시도하세요.")
    return parsed


async def stream_text(system: str, messages: list[dict]) -> AsyncIterator[str]:
    """텍스트를 조각조각 흘려보낸다. 첫 조각을 보내기 전에 실패하면 다음 모델로 넘어간다.
    오류는 예외 대신 '⚠️ 메시지' 조각으로 보낸다 (스트림이 이미 시작됐을 수 있으므로)."""
    try:
        p, c, models = connect()
    except HTTPException as e:
        yield f"⚠️ {e.detail}"
        return
    for i, model in enumerate(models):
        sent = False
        try:
            async for text in p.stream(c, model, system, messages):
                sent = True
                yield text
            return
        except Exception as e:
            if not sent and p.retryable(e) and i < len(models) - 1:
                continue
            yield f"\n\n⚠️ {to_http(e, p).detail}"
            return
