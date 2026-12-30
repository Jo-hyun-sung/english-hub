"""동기화 서버. 실제 Postgres로 확인하는 테스트는 TEST_DATABASE_URL이 있을 때만 돈다 (CI에는 항상 있다)"""

import os
from concurrent.futures import ThreadPoolExecutor

import psycopg
import pytest

from app.routers import sync

A, B = "a" * 64, "b" * 64
DB = os.environ.get("TEST_DATABASE_URL", "")


def test_sync_is_off_without_a_database(client, monkeypatch):
    monkeypatch.delenv("DATABASE_URL", raising=False)
    assert client.get("/api/health").json()["sync"] is False
    assert client.post("/api/sync/pull", json={"id": A}).status_code == 503


def test_sync_hides_the_database_address(client, monkeypatch, caplog):
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:secret-pw@127.0.0.1:1/x")
    r = client.post("/api/sync/pull", json={"id": A})
    assert r.status_code == 503 and "secret-pw" not in r.text + caplog.text


@pytest.mark.parametrize("body", [{"id": "short", "rev": 0, "data": "AAAA"}, {"id": A, "rev": -1, "data": "AAAA"},
                                  {"id": A, "rev": 0, "data": "<script>"}, {"id": A, "rev": 0, "data": "A" * (sync.MAX_DATA + 1)}])
def test_sync_rejects_bad_input(client, body):
    assert client.post("/api/sync/push", json=body).status_code == 422


@pytest.fixture
def box(client, monkeypatch):
    if not DB:
        pytest.skip("TEST_DATABASE_URL이 없어요")
    monkeypatch.setenv("DATABASE_URL", DB)
    with psycopg.connect(DB) as con:
        con.execute("DROP TABLE IF EXISTS sync_box")
    sync._ready.clear()
    return lambda what, **kw: client.post(f"/api/sync/{what}", json=kw)


def test_sync_keeps_versions(box):
    assert box("pull", id=A).json() == {"rev": 0, "data": None}
    assert box("push", id=A, rev=0, data="AAAA").json() == {"rev": 1}
    assert box("push", id=A, rev=0, data="BBBB").status_code == 409  # 다른 기기가 먼저 만들었다
    assert box("push", id=A, rev=1, data="CCCC").json() == {"rev": 2}
    assert box("push", id=A, rev=1, data="DDDD").status_code == 409  # 옛 판을 보고 올렸다
    assert box("pull", id=A).json() == {"rev": 2, "data": "CCCC"}
    assert box("pull", id=A, rev=2).json() == {"rev": 2, "data": None}  # 이미 가진 판은 다시 보내지 않는다
    assert box("pull", id=B).json()["rev"] == 0
    with psycopg.connect(DB) as con:
        assert con.execute("SELECT id FROM sync_box").fetchone()[0] != A  # 자리 번호는 해시로만 남긴다
    box("delete", id=A)
    assert box("pull", id=A).json()["rev"] == 0


def test_sync_only_one_of_many_wins(box):
    box("push", id=A, rev=0, data="AAAA")
    with ThreadPoolExecutor(8) as pool:
        codes = [r.status_code for r in pool.map(lambda i: box("push", id=A, rev=1, data="BBB" + str(i)), range(8))]
    assert sorted(codes) == [200] + [409] * 7


def test_sync_makes_room_by_dropping_old_boxes(box, monkeypatch):
    monkeypatch.setattr(sync, "MAX_BOXES", 1)
    box("push", id=A, rev=0, data="AAAA")
    assert box("push", id=B, rev=0, data="AAAA").status_code == 507
    with psycopg.connect(DB) as con:
        con.execute("UPDATE sync_box SET updated = now() - interval '2 years'")
    assert box("push", id=B, rev=0, data="AAAA").status_code == 200
    assert box("pull", id=A).json()["rev"] == 0
