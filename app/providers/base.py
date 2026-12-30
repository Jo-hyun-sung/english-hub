"""AI 회사 공통 모양. 회사마다 이 클래스를 구현하고, 라우터는 app.llm만 부른다."""

from collections.abc import AsyncIterator, Sequence
from typing import Any

from fastapi import HTTPException
from pydantic import BaseModel

Images = Sequence[tuple[bytes, str]]
MAX_TOKENS = 16_000  # 생각에 쓰는 토큰까지 포함한 상한 (문제 10개 + 해설이 넉넉히 들어간다)


class Provider:
    id: str
    label: str
    # 고를 수 있는 모델 [(모델 ID, 화면에 보일 설명)]. 첫 번째가 기본값. 비어 있으면 자동
    models: list[tuple[str, str]] = []

    def models_to_try(self, choice: str) -> list[str]:
        """요금을 내는 회사는 고른 모델만 쓴다. 목록에 없는 이름은 기본 모델로 바꾼다"""
        ids = [m for m, _ in self.models]
        return [choice if choice in ids else ids[0]]

    def make_client(self, key: str) -> Any:
        raise NotImplementedError

    async def check(self, client, model: str) -> None:
        """키가 동작하는지 모델 정보만 조회한다 (생성 요금·한도를 쓰지 않는다)"""
        raise NotImplementedError

    async def ask(self, client, model: str, system: str, prompt: str, schema: type[BaseModel],
                  thinking: str | None, images: Images) -> BaseModel | None:
        """형식에 맞는 답. 쓸 수 없는 답(거절 · 잘림 · 형식 오류)이면 None"""
        raise NotImplementedError

    def stream(self, client, model: str, system: str, messages: list[dict]) -> AsyncIterator[str]:
        """messages: [{"role": "user" | "assistant", "content": str}], 항상 user로 시작"""
        raise NotImplementedError

    def retryable(self, e: Exception) -> bool:
        """다음 모델로 넘어가 볼 만한 오류인가"""
        return False

    def to_http(self, e: Exception) -> HTTPException:
        raise NotImplementedError


class PaidProvider(Provider):
    """Claude · ChatGPT · OpenRouter: SDK의 오류 모양이 같다 (status_code, message, body). 혼잡하면 SDK가 스스로 다시 시도한다"""
    timeout = 90.0
    max_retries = 1
    billing_url: str

    def out_of_credit(self, e: Exception) -> bool:
        return getattr(e, "status_code", None) == 402

    def to_http(self, e: Exception) -> HTTPException:
        name, code, msg = self.label, getattr(e, "status_code", None), str(getattr(e, "message", "") or e)
        if self.out_of_credit(e):
            return HTTPException(402, f"{name} API 크레딧이 없어요. {self.billing_url} 에서 충전한 뒤 다시 시도해 주세요.")
        if code == 401:
            return HTTPException(401, f"{name} API 키가 올바르지 않아요. 설정 → AI 연결에서 키를 다시 확인해 주세요.")
        if code == 403:
            return HTTPException(403, f"이 {name} 키에는 필요한 권한이 없어요. 키의 권한 설정을 확인하거나 새 키를 만들어 주세요.")
        if code == 404:
            return HTTPException(404, f"이 {name} 키로는 고른 모델을 쓸 수 없어요. 설정 → AI 연결에서 다른 모델을 골라 주세요.")
        if code == 429:
            return HTTPException(429, f"{name} 사용량 한도에 도달했어요. 잠시 뒤에 다시 시도해 주세요.")
        if code and code >= 500:
            return HTTPException(503, f"{name} 서버가 혼잡해요. 잠시 후 다시 시도해 주세요.")
        if code:
            return HTTPException(400, f"{name} 요청 오류: {msg}")
        if "timeout" in type(e).__name__.lower():
            return HTTPException(504, "AI 응답이 너무 오래 걸립니다. 다시 시도하세요.")
        if "connection" in type(e).__name__.lower():
            return HTTPException(503, f"{name} 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.")
        return HTTPException(500, f"알 수 없는 오류 ({type(e).__name__})")


_DROP = {"title", "default", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "minLength", "maxLength", "minItems", "maxItems"}


def strict_schema(model: type[BaseModel]) -> dict:
    """Claude · ChatGPT가 모두 받아들이는 JSON 스키마: 모든 필드 필수, 추가 필드 금지, 지원하지 않는 조건은 뺀다.
    (뺀 조건은 답을 받은 뒤 Pydantic이 확인한다)"""
    def clean(node):
        if isinstance(node, list):
            return [clean(n) for n in node]
        if not isinstance(node, dict):
            return node
        out = {}
        for k, v in node.items():
            if k in ("properties", "$defs"):  # 여기의 키는 필드 이름이다 (title이라는 필드도 있다)
                out[k] = {name: clean(s) for name, s in v.items()}
            elif k not in _DROP:
                out[k] = clean(v)
        if out.get("type") == "object":
            out["required"] = list(out.get("properties", {}))
            out["additionalProperties"] = False
        return out
    return clean(model.model_json_schema())
