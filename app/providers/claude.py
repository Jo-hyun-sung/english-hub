"""Claude (Anthropic). SDK는 이 회사 키를 처음 쓸 때 불러온다."""

import base64

from pydantic import ValidationError

from app.providers.base import MAX_TOKENS, PaidProvider, strict_schema


class Claude(PaidProvider):
    id = "claude"
    label = "Claude"
    billing_url = "platform.claude.com"
    models = [("claude-opus-5-6", "Opus 5.6 · 가장 똑똑해요"), ("claude-sonnet-5-6", "Sonnet 5.6 · 요금 절반"),
              ("claude-haiku-5-5", "Haiku 5.5 · 가장 저렴해요")]

    def make_client(self, key):
        import anthropic
        return anthropic.AsyncAnthropic(api_key=key, timeout=self.timeout, max_retries=self.max_retries)

    async def check(self, client, model):
        await client.models.retrieve(model)

    def _options(self, model, system, messages) -> dict:
        kw = dict(model=model, max_tokens=MAX_TOKENS, system=system, messages=messages)
        if "haiku" not in model:  # 안전 필터에 잘못 걸린 요청은 다른 Claude 모델이 이어서 답한다 (Haiku는 지원하지 않음)
            kw |= dict(betas=["server-side-fallback-2026-07-01"], fallbacks="default")
        return kw

    async def ask(self, client, model, system, prompt, schema, thinking, images):
        content = [{"type": "image", "source": {"type": "base64", "media_type": mime, "data": base64.b64encode(data).decode()}}
                   for data, mime in images]
        content.append({"type": "text", "text": prompt})
        res = await client.beta.messages.create(
            **self._options(model, system, [{"role": "user", "content": content}]),
            output_config={"effort": "low", "format": {"type": "json_schema", "schema": strict_schema(schema)}})
        text = next((b.text for b in reversed(res.content) if b.type == "text"), "")
        if res.stop_reason != "end_turn" or not text:
            return None
        try:
            return schema.model_validate_json(text)
        except ValidationError:
            return None

    async def stream(self, client, model, system, messages):
        async with client.beta.messages.stream(**self._options(model, system, messages), output_config={"effort": "low"}) as s:
            async for text in s.text_stream:
                yield text
            final = await s.get_final_message()
        if final.stop_reason == "refusal":
            yield "\n\n⚠️ AI가 이 대화에는 답할 수 없다고 했어요. 다른 문장으로 다시 시도해 주세요."

    def out_of_credit(self, e):
        return super().out_of_credit(e) or "credit balance" in str(e).lower()
