"""🔄 기기 사이의 학습 기록 동기화.

브라우저가 암호화한 덩어리를 맡아 두기만 한다. 서버에는 동기화 코드도 암호 열쇠도 오지 않아서 내용을 읽을 수 없다.
환경 변수 DATABASE_URL(Postgres)이 없으면 동기화만 꺼지고 나머지는 그대로 동작한다.
"""

import hashlib
import logging
import os
from contextlib import contextmanager

import psycopg
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/sync", tags=["sync"])
log = logging.getLogger(__name__)

MAX_DATA = 2_000_000  # base64 글자 수. 압축한 뒤의 크기라서 몇 년치 기록도 들어간다
MAX_BOXES = 400       # 무료 DB(1GB)를 넘지 않게: 400 × 2MB
KEEP = "1 year"       # 이보다 오래 쓰지 않은 기록은 자리가 모자랄 때 지운다

TABLE = """CREATE TABLE IF NOT EXISTS sync_box (
    id text PRIMARY KEY, rev integer NOT NULL, data text NOT NULL, updated timestamptz NOT NULL DEFAULT now())"""
_ready: set[str] = set()  # 표를 만들어 둔 DB 주소


def configured() -> bool:
    return bool(os.environ.get("DATABASE_URL", "").strip())


@contextmanager
def _db():
    if not configured():
        raise HTTPException(503, "이 서버에는 동기화가 아직 준비되지 않았어요.")
    url = os.environ["DATABASE_URL"].strip()
    try:
        with psycopg.connect(url, connect_timeout=15) as con:
            if url not in _ready:
                con.execute(TABLE)
                _ready.add(url)
            yield con
    except psycopg.Error as e:
        log.warning("동기화 DB 오류: %s", type(e).__name__)  # 오류 문구에는 DB 주소가 들어 있을 수 있다
        raise HTTPException(503, "동기화 서버에 문제가 생겼어요. 기록은 이 기기에 그대로 있으니 잠시 뒤에 다시 시도해 주세요.") from None


class Box(BaseModel):
    id: str = Field(pattern=r"^[0-9a-f]{64}$")


class Pull(Box):
    rev: int = Field(default=0, ge=0)  # 이 기기가 이미 가진 판


class Push(Box):
    rev: int = Field(ge=0, lt=2**31 - 1)  # 합칠 때 본 판. 0이면 새로 만든다
    data: str = Field(min_length=1, max_length=MAX_DATA, pattern=r"^[A-Za-z0-9+/]+={0,2}$")


def _key(box: Box) -> str:
    """id를 아는 사람만 쓸 수 있으므로, DB가 새어도 남의 기록을 덮어쓰지 못하게 해시만 저장한다"""
    return hashlib.sha256(box.id.encode()).hexdigest()


@router.post("/pull")
def pull(req: Pull):
    with _db() as con:
        row = con.execute("SELECT rev, CASE WHEN rev = %s THEN NULL ELSE data END FROM sync_box WHERE id = %s", (req.rev, _key(req))).fetchone()
    return {"rev": row[0], "data": row[1]} if row else {"rev": 0, "data": None}


@router.post("/push")
def push(req: Push):
    """내가 본 판(rev) 그대로일 때만 바꾼다. 그사이 다른 기기가 올렸으면 409 → 다시 받아 합친다"""
    key = _key(req)
    with _db() as con:
        if req.rev:
            row = con.execute("UPDATE sync_box SET data = %s, rev = rev + 1, updated = now() WHERE id = %s AND rev = %s RETURNING rev",
                              (req.data, key, req.rev)).fetchone()
        else:
            if con.execute("SELECT count(*) FROM sync_box").fetchone()[0] >= MAX_BOXES:
                gone = con.execute("DELETE FROM sync_box WHERE updated < now() - %s::interval", (KEEP,)).rowcount
                if not gone:
                    raise HTTPException(507, "동기화를 쓰는 사람이 많아서 지금은 새로 시작할 수 없어요.")
            row = con.execute("INSERT INTO sync_box (id, rev, data) VALUES (%s, 1, %s) ON CONFLICT DO NOTHING RETURNING rev", (key, req.data)).fetchone()
    if not row:
        raise HTTPException(409, "다른 기기가 먼저 저장했어요.")
    return {"rev": row[0]}


@router.post("/delete")
def delete(req: Box):
    with _db() as con:
        con.execute("DELETE FROM sync_box WHERE id = %s", (_key(req),))
    return {"ok": True}
