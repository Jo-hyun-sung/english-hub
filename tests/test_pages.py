"""GitHub Pages용 화면 묶음과, 다른 주소에 있는 화면이 서버를 부르는 규칙(CORS)"""

import json
import re
from html import unescape

from fastapi.testclient import TestClient
from starlette.middleware.cors import CORSMiddleware

from app import llm
from app.main import STATIC, app, cors, site_origins
from scripts.build_pages import build

API = "https://api.example.com"
SITE = "https://someone.github.io"


def meta(html, name):
    return unescape(re.search(rf'<meta name="{name}" content="([^"]*)"', html)[1])


def test_build_makes_the_whole_site(tmp_path):
    out = tmp_path / "site"
    build(out, API + "/")
    html = (out / "index.html").read_text("utf-8")
    assert meta(html, "api-base") == API
    assert json.loads(meta(html, "ai-models")) == llm.provider_list()
    for f in ("sw.js", "manifest.webmanifest", "static/js/main.js", "static/css/app.css", "static/icons/icon-192.png"):
        assert (out / f).is_file(), f
    assert len(list((out / "static/img/part1").iterdir())) == len(list((STATIC / "img/part1").iterdir()))
    assert meta((STATIC / "index.html").read_text("utf-8"), "api-base") == ""  # 원본은 그대로 둔다


def test_screens_use_relative_paths():
    """/english-hub/ 아래에서도 열리게, 화면 파일은 맨 앞이 /인 주소를 쓰지 않는다 (/api는 api.js가 처리)"""
    bad = []
    for f in [*STATIC.rglob("*.js"), *STATIC.rglob("*.css"), STATIC / "index.html", STATIC / "manifest.webmanifest"]:
        bad += [f"{f.name}: {m}" for m in re.findall(r"""["'`(](/(?:static|sw\.js|manifest|#)[^"'`)]*)""", f.read_text("utf-8"))]
    assert not bad


def test_only_the_listed_site_may_call_the_server(monkeypatch):
    monkeypatch.setenv("ALLOWED_ORIGINS", f"{SITE}/ , ")
    assert site_origins() == [SITE]
    monkeypatch.delenv("ALLOWED_ORIGINS")
    assert site_origins() == []
    client = TestClient(CORSMiddleware(app, **cors([SITE])))
    ask = {"Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type,x-ai-key,x-ai-model"}
    ok = client.options("/api/word", headers={"Origin": SITE, **ask})
    assert ok.status_code == 200 and ok.headers["access-control-allow-origin"] == SITE
    no = client.options("/api/word", headers={"Origin": "https://evil.example", **ask})
    assert no.status_code == 400 and "access-control-allow-origin" not in no.headers
    bad_key = client.post("/api/key-check", headers={"Origin": SITE, "X-AI-Key": "not a key!"})
    assert bad_key.status_code == 400 and bad_key.headers["access-control-allow-origin"] == SITE  # 오류 문구도 화면에 보인다
