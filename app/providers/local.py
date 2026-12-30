"""내 컴퓨터에서 돌리는 AI. 서버를 켤 때 환경 변수 LOCAL_AI_URL을 주면 키 없이 쓴다 (start_my_ai.bat).
llama.cpp의 llama-server처럼 OpenAI Responses API와 같은 모양이면 된다."""

import os

from fastapi import HTTPException

from app.providers.chatgpt import ChatGPT

OFF = "내 컴퓨터의 AI에 연결하지 못했어요. start_my_ai.bat으로 다시 켜고 잠시 기다려 주세요."


def local_url() -> str:
    return os.environ.get("LOCAL_AI_URL", "").strip()


class Local(ChatGPT):
    id = "local"
    label = "내 AI"
    timeout = 180.0
    max_retries = 0
    models = [("local", "내 컴퓨터의 AI")]  # llama-server는 켤 때 고른 모델 하나만 쓴다

    def make_client(self, key):
        import openai
        return openai.AsyncOpenAI(api_key="local", base_url=local_url(), timeout=self.timeout, max_retries=self.max_retries)

    # 직접 학습한 어댑터(LoRA)는 문장 교정만 배웠다. 다른 일에 켜면 나빠지고, 서버는 앞 요청의 값을 이어 쓰기도 해서
    # 모든 요청에 켜고 끄는 값을 보낸다 (scripts/my_ai/README.md)
    def _lora(self, on: bool) -> dict:
        scale = os.environ.get("LOCAL_AI_LORA", "").strip()
        return {"extra_body": {"lora": [{"id": 0, "scale": float(scale) if on else 0}]}} if scale else {}

    def _options(self, model, system, messages):
        messages = [{"type": "message", **m} if m["role"] == "assistant" else m for m in messages]  # llama-server는 type이 있어야 받는다
        return {**super()._options(model, system, messages), **self._lora(False)}

    def extra(self, schema):
        fix = schema.__name__ == "Correction"
        return {**self._lora(True), "temperature": 0.2, "max_output_tokens": 1500} if fix else {}

    async def ask(self, client, model, system, prompt, schema, thinking, images):
        if images:
            raise HTTPException(400, "내 컴퓨터의 AI는 사진을 볼 수 없어요. 사진 기능은 설정 → AI 연결에서 Gemini 같은 키를 넣고 써 주세요.")
        return await super().ask(client, model, system, prompt, schema, thinking, images)

    def to_http(self, e):
        name = type(e).__name__.lower()
        if "connection" in name and "timeout" not in name:
            return HTTPException(503, OFF)
        return super().to_http(e)
