"""OpenRouter: 키 하나로 여러 회사의 모델을 쓰는 중개 서비스. OpenAI와 같은 모양의 Chat Completions API라서 openai SDK를 쓴다."""

import base64
import os
import re

from fastapi import HTTPException
from pydantic import ValidationError

from app.providers.base import MAX_TOKENS, PaidProvider, strict_schema

FREE = "free"
# 앞의 모델이 막히면 OpenRouter가 다음 모델로 넘긴다(최대 3개). 무료 모델은 자주 사라지므로 마지막은 남은 무료 모델을 골라 주는 openrouter/free.
# 여기에 유료 모델을 섞으면 말없이 요금이 나오므로 넣지 않는다
FREE_TEXT = ["z-ai/glm-5.3:free", "nvidia/nemotron-3.5-super-vl:free", "openrouter/free"]
FREE_VISION = ["nvidia/nemotron-3.5-super-vl:free", "particle-ai/particle-1:free", "openrouter/free"]

FAILED = "OpenRouter가 답을 만들지 못했어요. 다시 시도해 주세요."


class OpenRouter(PaidProvider):
    id = "openrouter"
    label = "OpenRouter"
    billing_url = "openrouter.ai/settings/credits"
    models = [(FREE, "무료 모델 자동 · 하루 50번까지"), ("deepseek/deepseek-v4.1-flash", "DeepSeek V4.1 Flash · 유료 중 가장 저렴해요"),
              ("mistralai/mistral-large-4-0", "Mistral Large 4 · 중간 요금"), ("x-ai/grok-4.7", "Grok 4.7 · 가장 비싸요")]

    def make_client(self, key):
        import openai
        return openai.AsyncOpenAI(api_key=key, base_url=os.environ.get("OPENROUTER_BASE_URL") or "https://openrouter.ai/api/v1",
                                  timeout=self.timeout, max_retries=self.max_retries)

    async def check(self, client, model):
        await client.get("/key", cast_to=object)  # 모델 목록은 키가 틀려도 보여 주므로 키 정보를 조회한다

    def _options(self, model, system, messages, vision=False) -> dict:
        extra = {"reasoning": {"effort": "low"}}
        if model == FREE:
            extra["models"] = FREE_VISION if vision else FREE_TEXT
            model = extra["models"][0]
        return dict(model=model, messages=[{"role": "system", "content": system}, *messages], max_tokens=MAX_TOKENS, extra_body=extra)

    async def ask(self, client, model, system, prompt, schema, thinking, images):
        content = [{"type": "image_url", "image_url": {"url": f"data:{mime};base64,{base64.b64encode(data).decode()}"}} for data, mime in images]
        content.append({"type": "text", "text": prompt})
        kw = self._options(model, system, [{"role": "user", "content": content}], vision=bool(images))
        kw["extra_body"]["provider"] = {"require_parameters": True}
        res = await client.chat.completions.create(**kw, response_format={
            "type": "json_schema", "json_schema": {"name": schema.__name__, "strict": True, "schema": strict_schema(schema)}})
        if error := getattr(res, "error", None):  # 연결은 됐지만 모델 쪽에서 실패하면 200 안에 오류가 온다
            raise self._to_http(error.get("code"), str(error.get("message", ""))) or HTTPException(502, FAILED)
        choice = res.choices[0] if res.choices else None
        if not choice or choice.finish_reason != "stop" or not choice.message.content:
            return None
        found = re.search(r"\{.*\}", choice.message.content, re.S)  # ```json 으로 감싸는 모델이 있다
        try:
            return schema.model_validate_json(found[0]) if found else None
        except ValidationError:
            return None

    async def stream(self, client, model, system, messages):
        async for chunk in await client.chat.completions.create(**self._options(model, system, messages), stream=True):
            if chunk.choices and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    def _to_http(self, code, msg: str) -> HTTPException | None:
        """OpenRouter에서만 뜻이 다른 오류. 나머지는 None"""
        if code == 404 and "policy" in msg.lower():
            return HTTPException(404, "OpenRouter 개인정보 설정이 이 모델을 막고 있어요. openrouter.ai/settings/privacy 에서 허용하거나 다른 모델을 골라 주세요.")
        if code == 429:
            return HTTPException(429, "OpenRouter 한도에 닿았거나 모델이 혼잡해요. 무료 모델은 1분에 20번, 하루 50번까지 쓸 수 있어요. 잠시 뒤에 다시 시도하거나 다른 모델을 골라 주세요.")
        if code == 408:
            return HTTPException(504, "AI 응답이 너무 오래 걸립니다. 다시 시도하세요.")
        if code == 402:
            return HTTPException(402, f"OpenRouter 크레딧이 없어요. {self.billing_url} 에서 충전하거나 설정에서 무료 모델을 골라 주세요.")
        return None

    def to_http(self, e):
        code, body = getattr(e, "status_code", None), getattr(e, "body", None)
        if code is None and isinstance(body, dict):  # 스트림 도중의 오류에는 상태 코드가 없고 본문에만 있다
            code = body.get("code")
            if code is not None:
                return self._to_http(code, str(e)) or HTTPException(502, FAILED)
        if code in (402, 404, 408, 429):
            return self._to_http(code, str(getattr(e, "message", "") or e)) or super().to_http(e)
        return super().to_http(e)
