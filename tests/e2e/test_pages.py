"""화면은 GitHub Pages(/english-hub/ 아래), AI는 다른 주소의 서버일 때"""

import functools
import http.server
import json
import threading

import pytest
import uvicorn
from starlette.middleware.cors import CORSMiddleware

from app.main import app, cors
from scripts.build_pages import build

from .conftest import _free_port
from .test_flows import RETURNING, expect

pytestmark = pytest.mark.e2e
KEY = "AIzaSy" + "x" * 33


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript",
                      ".webmanifest": "application/manifest+json"}

    def log_message(self, *args):
        pass


class Web(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # 기본값(5)이면 JS 파일 수십 개를 한꺼번에 받을 때 연결이 거절되기도 한다


@pytest.fixture(scope="module")
def site(base_url, tmp_path_factory):
    """base_url: 가짜 AI를 끼우는 준비까지 함께 쓴다"""
    root = tmp_path_factory.mktemp("pages")
    web = Web(("127.0.0.1", 0), functools.partial(Quiet, directory=str(root)))
    origin = f"http://127.0.0.1:{web.server_port}"
    port = _free_port()
    server = uvicorn.Server(uvicorn.Config(CORSMiddleware(app, **cors([origin])), host="127.0.0.1", port=port, log_level="warning"))
    build(root / "english-hub", f"http://127.0.0.1:{port}")
    for run in (web.serve_forever, server.run):
        threading.Thread(target=run, daemon=True).start()
    yield f"{origin}/english-hub/"
    server.should_exit = True
    web.shutdown()


@pytest.fixture
def pages(browser, site):
    """새 브라우저로 연 사이트. 못 받은 파일이나 페이지 오류가 있으면 실패"""
    with browser.new_context(viewport={"width": 1280, "height": 860}, locale="ko-KR") as ctx:
        pg = ctx.new_page()
        pg.set_default_timeout(10_000)
        pg.site, pg.api_calls, bad = site, [], []
        pg.on("pageerror", lambda e: bad.append(str(e)))
        pg.on("response", lambda r: bad.append(f"{r.status} {r.url}") if r.status >= 400 else None)
        ctx.on("request", lambda r: pg.api_calls.append(r.url) if "/api/" in r.url else None)
        yield pg
        assert not bad


def enter(pg, path, key=""):
    pg.goto(pg.site + "static/icons/icon.svg")
    pg.evaluate("""([d, k]) => { localStorage.setItem('englishHub.v1', JSON.stringify(d)); if (k) localStorage.setItem('englishHub.geminiKey', k); }""",
                [RETURNING, key])
    pg.goto(pg.site + path)


def test_bank_needs_no_server(pages):
    """키가 없으면 서버를 한 번도 부르지 않고 사진 문제까지 바로 푼다"""
    enter(pages, "#/toeic/practice")
    expect(pages.locator("#aiBanner")).to_contain_text("AI가 아직 연결되지 않았어요")
    pages.click('[data-part="lc1"]')
    pages.click("#pGen")
    photo = pages.locator(".qset .p1-photo").first
    expect(photo).to_be_visible()
    pages.wait_for_function("document.querySelector('.p1-photo').naturalWidth > 0")
    assert pages.api_calls == []


def test_opens_offline_after_first_visit(pages):
    enter(pages, "#/home")
    pages.wait_for_function("navigator.serviceWorker.controller")
    assert pages.evaluate("navigator.serviceWorker.ready.then((r) => r.scope)") == pages.site
    pages.reload()
    expect(pages.locator("#view-home")).to_be_visible()
    pages.wait_for_function("""async () => (await Promise.all(performance.getEntriesByType('resource')
        .filter((r) => r.name.startsWith(location.origin)).map((r) => caches.match(r.name)))).every(Boolean)""")  # 캐시에 다 담길 때까지
    pages.context.set_offline(True)
    pages.reload()
    expect(pages.locator("#view-home")).to_be_visible()


def test_other_projects_caches_survive(pages):
    """github.io 주소 하나를 여러 프로젝트가 나눠 쓰므로, 다른 프로젝트의 캐시는 지우지 않는다"""
    pages.goto(pages.site + "static/icons/icon.svg")
    pages.evaluate("Promise.all(['other-app-v1', 'english-hub-v0'].map((n) => caches.open(n)))")
    pages.goto(pages.site)
    pages.wait_for_function("navigator.serviceWorker.controller")
    names = pages.evaluate("caches.keys()")
    assert "other-app-v1" in names and "english-hub-v0" not in names


def test_ai_works_across_addresses(pages, fake_ai):
    enter(pages, "#/settings", KEY)
    expect(pages.locator("#aiConnect")).to_contain_text("Gemini로 연결됨")
    pages.goto(pages.site + "#/toeic/practice")
    pages.click('[data-part="5"]')
    before = len(fake_ai.calls)
    pages.click("#pGen")
    expect(pages.locator(".qset .q").first).to_be_visible()
    assert len(fake_ai.calls) > before


def test_sleeping_server_is_woken(pages, fake_ai):
    """서버가 자고 있으면 켜질 때까지 안내하며 기다렸다가 이어서 처리한다"""
    asleep = [True]
    pages.route("**/api/**", lambda r: r.abort() if asleep else r.continue_())
    enter(pages, "#/toeic/practice", KEY)
    pages.click('[data-part="5"]')
    pages.click("#pGen")
    expect(pages.locator("#wakeBanner")).to_contain_text("1분쯤")
    asleep.clear()
    expect(pages.locator(".qset .q").first).to_be_visible()
    expect(pages.locator("#wakeBanner")).to_be_hidden()
