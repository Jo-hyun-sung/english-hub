"""브라우저 e2e 테스트 준비: 가짜 AI를 끼운 서버를 띄우고, 테스트마다 빈 브라우저 기록으로 시작한다.

실행: uv sync --group e2e && uv run playwright install chromium && uv run pytest -m e2e
(이미 설치된 크롬을 쓰려면 E2E_BROWSER_CHANNEL=chrome)
"""

import os
import socket
import threading
import time

import pytest
import uvicorn

from app import llm
from app.main import app

from .fake_ai import FakeAI

playwright_api = pytest.importorskip("playwright.sync_api")


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="session")
def fake_ai():
    return FakeAI()


@pytest.fixture(scope="session")
def base_url(fake_ai):
    mp = pytest.MonkeyPatch()
    mp.setattr(llm, "ask_json", fake_ai.ask_json)
    mp.setattr(llm, "stream_text", fake_ai.stream_text)
    mp.setattr(llm, "has_key", lambda: True)
    port = _free_port()
    server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning"))
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    for _ in range(100):
        if server.started:
            break
        time.sleep(0.1)
    else:
        raise RuntimeError("테스트 서버가 켜지지 않았어요")
    yield f"http://127.0.0.1:{port}/"
    server.should_exit = True
    thread.join(timeout=5)
    mp.undo()


@pytest.fixture(scope="session")
def browser():
    with playwright_api.sync_playwright() as p:
        channel = os.environ.get("E2E_BROWSER_CHANNEL") or None
        b = p.chromium.launch(channel=channel)
        yield b
        b.close()


@pytest.fixture
def page(browser, base_url, request):
    """빈 기록의 새 브라우저. 테스트가 끝날 때 페이지 오류가 하나라도 있었으면 실패시킨다."""
    viewport = getattr(request, "param", None) or {"width": 1280, "height": 860}
    ctx = browser.new_context(viewport=viewport, locale="ko-KR", service_workers="block")
    pg = ctx.new_page()
    pg.set_default_timeout(10_000)
    errors: list[str] = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.base = base_url
    yield pg
    ctx.close()
    assert not errors, f"페이지 오류: {errors}"


def open_app(page, path="#/home", data=None):
    """기록을 정한 상태로 앱을 연다 (data=None이면 처음 온 사람)"""
    page.goto(page.base)
    page.evaluate("d => { localStorage.clear(); if (d) localStorage.setItem('englishHub.v1', JSON.stringify(d)); }", data)
    page.goto(page.base + path)
    page.reload()
