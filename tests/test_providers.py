"""Gemini · Claude · ChatGPT 키로 각각 올바른 회사에, 올바른 모양의 요청이 가는지 진짜 SDK로 확인한다."""

import asyncio
import json

import pytest
from fastapi import HTTPException

from app import llm
from app.schemas import ToeicSet

from .fake_apis import (FakeApis, claude_message, claude_stream, gemini_response, openai_response, openai_stream)

KEYS = {"gemini": "AIza" + "g" * 35, "claude": "sk-ant-api03-" + "c" * 90, "openai": "sk-proj-" + "o" * 150}
SET = json.dumps({"passage": "", "questions": [
    {"question": "q", "choices": ["a", "b", "c", "d"], "answer_index": 1, "category": "품사", "explanation_ko": "설명",
     "key_word": "report", "key_word_ko": "보고서"}], "verified": False}, ensure_ascii=False)
REPLY = {"gemini": gemini_response, "claude": claude_message, "openai": openai_response}


@pytest.fixture
def apis(monkeypatch):
    f = FakeApis()
    monkeypatch.setenv("GOOGLE_GEMINI_BASE_URL", f.url)
    monkeypatch.setenv("ANTHROPIC_BASE_URL", f.url)
    monkeypatch.setenv("OPENAI_BASE_URL", f.url + "/v1")
    llm._user_clients.clear()
    yield f
    llm._user_clients.clear()
    f.close()


def run(provider, coro_fn, model=""):
    async def go():
        k, m = llm.user_key.set(KEYS[provider]), llm.user_model.set(model)
        try:
            return await coro_fn()
        finally:
            llm.user_key.reset(k)
            llm.user_model.reset(m)
            llm._user_clients.clear()  # 이벤트 루프마다 새 연결
    return asyncio.run(go())


def ask(images=()):
    return lambda: llm.ask_json("SYSTEM", "PROMPT", ToeicSet, thinking="LOW", images=images)


async def _collect():
    return [p async for p in llm.stream_text("SYSTEM", [
        {"role": "user", "content": "start"}, {"role": "assistant", "content": "Hi!"}, {"role": "user", "content": "A latte"}])]


@pytest.mark.parametrize("provider", KEYS)
def test_key_decides_the_provider(provider):
    assert llm.provider_of(KEYS[provider]).id == provider
    assert llm.valid_key_format(KEYS[provider])


@pytest.mark.parametrize("provider", KEYS)
def test_ask_json_reads_each_providers_reply(apis, provider):
    apis.queue.append((200, REPLY[provider](SET)))
    out = run(provider, ask())
    assert out.questions[0].answer_index == 1 and out.questions[0].key_word == "report"
    sent = apis.requests[0]
    assert "SYSTEM" in json.dumps(sent["body"]) and "PROMPT" in json.dumps(sent["body"])
    others = [k for p, k in KEYS.items() if p != provider]
    assert KEYS[provider] in json.dumps(sent["headers"])
    assert not any(k in json.dumps(sent) for k in others)


def _objects(schema):
    if isinstance(schema, dict):
        if schema.get("type") == "object":
            yield schema
        for v in schema.values():
            yield from _objects(v)
    elif isinstance(schema, list):
        for v in schema:
            yield from _objects(v)


@pytest.mark.parametrize("provider", ["claude", "openai"])
def test_schema_is_strict_and_asks_for_every_field(apis, provider):
    """기본값이 있는 필드(key_word)도 꼭 받아야 단어장에 넣을 수 있고, OpenAI는 default·빠진 required를 거절한다"""
    apis.queue.append((200, REPLY[provider](SET)))
    run(provider, ask())
    body = apis.requests[0]["body"]
    fmt = body["output_config"]["format"] if provider == "claude" else body["text"]["format"]
    assert fmt["type"] == "json_schema"
    objs = list(_objects(fmt["schema"]))
    assert len(objs) == 2
    for o in objs:
        assert o["additionalProperties"] is False and set(o["required"]) == set(o["properties"])
    assert not any(f'"{k}"' in json.dumps(fmt["schema"]) for k in ("default", "minimum", "maximum"))


def test_schema_keeps_a_field_that_is_called_title():
    from app.schemas import Passage
    assert set(llm.strict_schema(Passage)["properties"]) == {"title", "passage"}


def test_claude_request_shape(apis):
    apis.queue.append((200, claude_message(SET)))
    run("claude", ask(images=[(b"\x89PNG", "image/png")]))
    r = apis.requests[0]
    assert r["path"].startswith("/v1/messages") and r["body"]["model"] == "claude-opus-5-6"
    assert r["body"]["output_config"]["effort"] == "low"
    assert not {"temperature", "top_p", "top_k", "thinking"} & set(r["body"])
    image, text = r["body"]["messages"][0]["content"]
    assert image["source"] == {"type": "base64", "media_type": "image/png", "data": "iVBORw=="} and text["text"] == "PROMPT"
    # 안전 필터에 잘못 걸린 요청은 서버 쪽에서 다른 Claude 모델로 이어 간다 (Haiku는 지원하지 않음)
    assert r["body"]["fallbacks"] == "default" and "server-side-fallback" in r["headers"]["anthropic-beta"]
    apis.queue.append((200, claude_message(SET)))
    run("claude", ask(), model="claude-haiku-5-5")
    assert apis.requests[1]["body"]["model"] == "claude-haiku-5-5" and "fallbacks" not in apis.requests[1]["body"]


def test_openai_request_shape(apis):
    apis.queue.append((200, openai_response(SET)))
    run("openai", ask(images=[(b"\x89PNG", "image/png")]))
    r = apis.requests[0]
    assert r["path"] == "/v1/responses" and r["body"]["model"] == "gpt-6.2-sol"
    assert r["body"]["store"] is False and r["body"]["reasoning"] == {"effort": "low"} and r["body"]["text"]["format"]["strict"] is True
    image, text = r["body"]["input"][0]["content"]
    assert image["image_url"] == "data:image/png;base64,iVBORw==" and text == {"type": "input_text", "text": "PROMPT"}


def test_unknown_model_choice_uses_the_default(apis):
    apis.queue.append((200, openai_response(SET)))
    run("openai", ask(), model="claude-haiku-5-5")
    assert apis.requests[0]["body"]["model"] == "gpt-6.2-sol"


@pytest.mark.parametrize("provider,reply", [
    ("gemini", "".join(f"data: {json.dumps(gemini_response(p))}\n\n" for p in ("Hi ", "there"))),
    ("claude", claude_stream(["Hi ", "there"])), ("openai", openai_stream(["Hi ", "there"]))])
def test_chat_streams_and_keeps_the_history(apis, provider, reply):
    apis.queue.append((200, reply))
    assert "".join(run(provider, _collect)) == "Hi there"
    body = apis.requests[0]["body"]
    turns = body.get("contents") or body.get("messages") or body.get("input")
    assert [t["role"] for t in turns] == ["user", "model" if provider == "gemini" else "assistant", "user"]
    assert "A latte" in json.dumps(turns[-1])


@pytest.mark.parametrize("provider,reply", [("claude", claude_stream([], stop="refusal")), ("openai", openai_stream([], failed=True))])
def test_failed_chat_says_so(apis, provider, reply):
    apis.queue.append((200, reply))
    out = "".join(run(provider, _collect))
    assert "⚠️" in out


@pytest.mark.parametrize("provider,reply", [
    ("claude", claude_message(SET[:40], stop="max_tokens")), ("claude", claude_message("", stop="refusal", content=[])),
    ("claude", claude_message(SET, stop="schema_enforcement_failed")),
    ("openai", openai_response(SET[:40], status="incomplete")), ("openai", openai_response(refusal="no"))])
def test_unusable_reply_is_502(apis, provider, reply):
    apis.queue.append((200, reply))
    with pytest.raises(HTTPException) as e:
        run(provider, ask())
    assert e.value.status_code == 502


def _err(provider, status, message, code=None, kind="error"):
    if provider == "claude":
        return {"type": "error", "error": {"type": kind, "message": message}}
    return {"error": {"message": message, "type": kind, "code": code}}


@pytest.mark.parametrize("provider,status,body,expect,words", [
    ("claude", 401, _err("claude", 401, "invalid x-api-key", kind="authentication_error"), 401, "Claude"),
    ("openai", 401, _err("openai", 401, "Incorrect API key provided: sk-proj-oooo", code="invalid_api_key"), 401, "ChatGPT"),
    ("claude", 402, _err("claude", 402, "billing", kind="billing_error"), 402, "크레딧"),
    ("claude", 400, _err("claude", 400, "Your credit balance is too low", kind="invalid_request_error"), 402, "크레딧"),
    ("openai", 429, _err("openai", 429, "You exceeded your current quota", code="insufficient_quota"), 402, "크레딧"),
    ("openai", 429, _err("openai", 429, "Rate limit reached", code="rate_limit_exceeded"), 429, "한도"),
    ("claude", 529, _err("claude", 529, "Overloaded", kind="overloaded_error"), 503, "혼잡"),
    ("claude", 403, _err("claude", 403, "no", kind="permission_error"), 403, "권한"),
    ("openai", 404, _err("openai", 404, "The model does not exist", code="model_not_found"), 404, "모델"),
])
def test_errors_become_korean_messages(apis, monkeypatch, provider, status, body, expect, words):
    monkeypatch.setattr(llm.PROVIDERS[provider], "max_retries", 0)
    apis.queue.append((status, body))
    with pytest.raises(HTTPException) as e:
        run(provider, ask())
    assert e.value.status_code == expect and words in e.value.detail
    assert "sk-" not in e.value.detail and "Gemini" not in e.value.detail


@pytest.mark.parametrize("provider,path", [("gemini", "/v1/models/gemini-"), ("claude", "/v1/models/claude-opus-5-6"), ("openai", "/v1/models/gpt-6.2-sol")])
def test_key_check_does_not_generate_anything(apis, provider, path):
    info = {"gemini": {"name": "models/x"}, "claude": {"id": "claude-opus-5-6", "type": "model", "display_name": "x", "created_at": "2026-12-01T00:00:00Z"},
            "openai": {"id": "gpt-6.2-sol", "object": "model", "created": 1, "owned_by": "openai"}}
    apis.queue.append((200, info[provider]))
    run(provider, llm.check_key)
    assert [r["method"] for r in apis.requests] == ["GET"] and apis.requests[0]["path"].startswith(path)


def test_api_accepts_any_providers_key(client, apis):
    apis.queue.append((200, claude_message(SET)))
    r = client.post("/api/toeic", json={"part": "5", "verify": False}, headers={"X-AI-Key": KEYS["claude"], "X-AI-Model": "claude-sonnet-5-6"})
    assert r.status_code == 200 and r.json()["questions"][0]["question"] == "q"
    assert apis.requests[0]["body"]["model"] == "claude-sonnet-5-6"
    assert llm.user_key.get() == "" and llm.user_model.get() == ""


def test_chat_api_streams_with_a_claude_key(client, apis):
    apis.queue.append((200, claude_stream(["Hello!"])))
    r = client.post("/api/chat", json={"scenario": "cafe", "messages": []}, headers={"X-AI-Key": KEYS["claude"]})
    assert r.text == "Hello!" and apis.requests[0]["body"]["messages"][0]["role"] == "user"


def test_health_lists_providers_and_models(client):
    ps = {p["id"]: p for p in client.get("/api/health").json()["providers"]}
    assert list(ps) == ["gemini", "claude", "openai"]
    assert ps["claude"]["models"][0]["id"] == "claude-opus-5-6" and ps["openai"]["models"][0]["id"] == "gpt-6.2-sol"
    assert ps["gemini"]["models"] == []  # 무료 모델을 자동으로 고른다
