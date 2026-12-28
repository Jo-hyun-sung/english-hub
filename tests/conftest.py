"""테스트는 실제 Gemini를 부르지 않는다. llm.ask_json / llm.stream_text를 가짜로 바꿔 끼운다."""

import pytest
from fastapi.testclient import TestClient

from app import llm
from app.main import app


class FakeLLM:
    """스키마 이름별로 미리 정한 응답을 돌려주고, 받은 요청을 기록한다."""

    def __init__(self):
        self.replies: dict[str, list] = {}
        self.calls: list[tuple[str, str]] = []
        self.images: list[list] = []

    def on(self, schema_name: str, *replies):
        self.replies.setdefault(schema_name, []).extend(replies)

    async def ask_json(self, system, prompt, schema, thinking="MINIMAL", images=()):
        self.calls.append((schema.__name__, prompt))
        self.images.append(list(images))
        queue = self.replies.get(schema.__name__)
        if not queue:
            raise AssertionError(f"no fake reply for {schema.__name__}")
        reply = queue.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return schema.model_validate(reply)

    async def stream_text(self, system, contents):
        self.calls.append(("stream", system))
        for part in ["Hi! ", "What can I ", "get you?"]:
            yield part


@pytest.fixture
def fake(monkeypatch):
    f = FakeLLM()
    monkeypatch.setattr(llm, "ask_json", f.ask_json)
    monkeypatch.setattr(llm, "stream_text", f.stream_text)
    return f


@pytest.fixture
def client():
    return TestClient(app)
