"""ChatGPT (OpenAI). SDK는 이 회사 키를 처음 쓸 때 불러온다."""

import base64

from fastapi import HTTPException
from pydantic import ValidationError

from app.providers.base import MAX_TOKENS, PaidProvider, strict_schema


class ChatGPT(PaidProvider):
    id = "openai"
    label = "ChatGPT"
    billing_url = "platform.openai.com"
    models = [("gpt-6.2-sol", "GPT-6.2 Sol · 균형 잡힌 기본"), ("gpt-6.1-terra", "GPT-6.1 Terra · 요금 절반"),
              ("gpt-6-luna", "GPT-6 Luna · 가장 저렴해요")]

    def make_client(self, key):
        import openai
        return openai.AsyncOpenAI(api_key=key, timeout=self.timeout, max_retries=self.max_retries)

    async def check(self, client, model):
        await client.models.retrieve(model)

    def _options(self, model, system, messages) -> dict:
        # store=False: 대화와 답을 OpenAI 쪽 응답 기록에 남기지 않는다
        return dict(model=model, instructions=system, input=messages, max_output_tokens=MAX_TOKENS,
                    reasoning={"effort": "low"}, store=False)

    def extra(self, schema) -> dict:
        """요청에 더 넣을 것 (내 컴퓨터의 AI가 쓴다)"""
        return {}

    async def ask(self, client, model, system, prompt, schema, thinking, images):
        content = [{"type": "input_image", "image_url": f"data:{mime};base64,{base64.b64encode(data).decode()}"} for data, mime in images]
        content.append({"type": "input_text", "text": prompt})
        res = await client.responses.create(
            **{**self._options(model, system, [{"role": "user", "content": content}]), **self.extra(schema)},
            text={"format": {"type": "json_schema", "name": schema.__name__, "schema": strict_schema(schema), "strict": True}})
        if res.status != "completed" or not res.output_text:
            return None
        try:
            return schema.model_validate_json(res.output_text)
        except ValidationError:
            return None

    async def stream(self, client, model, system, messages):
        async for event in await client.responses.create(**self._options(model, system, messages), stream=True):
            if event.type == "response.output_text.delta":
                yield event.delta
            elif event.type in ("response.failed", "response.refusal.done"):
                raise HTTPException(502, "ChatGPT가 답을 만들지 못했어요. 다시 시도해 주세요.")

    def out_of_credit(self, e):
        # 크레딧이 없을 때도 429로 온다. 기다려도 풀리지 않으므로 '한도'와 구분해서 알려 준다
        return super().out_of_credit(e) or getattr(e, "code", None) == "insufficient_quota"
