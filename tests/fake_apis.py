"""AI 회사들의 API를 흉내 내는 작은 HTTP 서버. 진짜 SDK가 실제로 보내는 요청을 기록하고, 정해 둔 응답을 돌려준다."""

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


def sse(events: list[dict]) -> str:
    return "".join((f"event: {e['type']}\n" if "type" in e else "") + f"data: {json.dumps(e, ensure_ascii=False)}\n\n" for e in events)


def claude_message(text="", stop="end_turn", content=None):
    return {"id": "msg_1", "type": "message", "role": "assistant", "model": "claude-opus-5-6",
            "content": content if content is not None else [{"type": "thinking", "thinking": "", "signature": "s"}, {"type": "text", "text": text}],
            "stop_reason": stop, "stop_sequence": None, "usage": {"input_tokens": 1, "output_tokens": 1}}


def claude_stream(parts, stop="end_turn"):
    return sse([
        {"type": "message_start", "message": {**claude_message(content=[]), "stop_reason": None}},
        {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}},
        *({"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": p}} for p in parts),
        {"type": "content_block_stop", "index": 0},
        {"type": "message_delta", "delta": {"stop_reason": stop, "stop_sequence": None}, "usage": {"output_tokens": 1}},
        {"type": "message_stop"}])


def openai_response(text="", status="completed", refusal=None):
    part = {"type": "refusal", "refusal": refusal} if refusal else {"type": "output_text", "text": text, "annotations": []}
    return {"id": "resp_1", "object": "response", "created_at": 1, "status": status, "model": "gpt-6.2-sol", "error": None,
            "incomplete_details": None if status == "completed" else {"reason": "max_output_tokens"},
            "instructions": None, "metadata": {}, "parallel_tool_calls": True, "tool_choice": "auto", "tools": [],
            "output": [{"id": "m1", "type": "message", "role": "assistant", "status": status, "content": [part]}]}


def openai_stream(parts, failed=False):
    base = {"item_id": "m1", "output_index": 0, "content_index": 0}
    end = ({"type": "response.failed", "sequence_number": 99, "response": {**openai_response(), "status": "failed", "error": {"code": "server_error", "message": "x"}}}
           if failed else {"type": "response.completed", "sequence_number": 99, "response": openai_response("".join(parts))})
    return sse([{"type": "response.output_text.delta", "sequence_number": i, "delta": p, "logprobs": [], **base} for i, p in enumerate(parts)] + [end])


def router_response(text="", finish="stop"):
    return {"id": "gen-1", "object": "chat.completion", "created": 1, "model": "z-ai/glm-5.3:free",
            "choices": [{"index": 0, "finish_reason": finish, "message": {"role": "assistant", "content": text}}]}


def router_stream(parts, failed=False):
    """OpenRouter는 스트림 중간에 ': OPENROUTER PROCESSING' 주석을 섞고, 오류도 200 스트림 안에 넣어 보낸다"""
    def chunk(**kw):
        return {"id": "gen-1", "object": "chat.completion.chunk", "created": 1, "model": "m", **kw}
    end = (chunk(error={"code": 429, "message": "Rate limit exceeded"}, choices=[{"index": 0, "delta": {"content": ""}, "finish_reason": "error"}])
           if failed else chunk(choices=[]))
    return ": OPENROUTER PROCESSING\n\n" + sse([chunk(choices=[{"index": 0, "delta": {"content": p}, "finish_reason": None}]) for p in parts] + [end]) + "data: [DONE]\n\n"


def gemini_response(text):
    return {"candidates": [{"content": {"role": "model", "parts": [{"text": text}]}, "finishReason": "STOP"}]}


class FakeApis:
    """queue에 (상태 코드, 본문) 을 넣으면 순서대로 돌려준다. 본문이 문자열이면 SSE 스트림으로 보낸다."""

    def __init__(self):
        self.requests: list[dict] = []
        self.queue: list[tuple[int, dict | str]] = []
        fake = self

        class Handler(BaseHTTPRequestHandler):
            def _serve(self):
                size = int(self.headers.get("content-length") or 0)
                raw = self.rfile.read(size)
                fake.requests.append({"method": self.command, "path": self.path, "body": json.loads(raw) if raw else None,
                                      "headers": {k.lower(): v for k, v in self.headers.items()}})
                status, body = fake.queue.pop(0) if fake.queue else (500, {"error": {"message": "no reply queued"}})
                data = (body if isinstance(body, str) else json.dumps(body)).encode()
                self.send_response(status)
                self.send_header("content-type", "text/event-stream" if isinstance(body, str) else "application/json")
                self.send_header("content-length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            do_GET = do_POST = _serve

            def log_message(self, *a):
                pass

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.server.server_port}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()
