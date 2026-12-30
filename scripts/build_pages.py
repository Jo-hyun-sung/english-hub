"""GitHub Pages에 올릴 화면 묶음을 만든다. 화면 파일은 그대로 복사하고, AI 서버 주소와 고를 수 있는 모델만 적어 넣는다.

실행: uv run python -m scripts.build_pages <만들 폴더> <AI 서버 주소>
"""

import json
import shutil
import sys
from html import escape
from pathlib import Path

from app.llm import provider_list

STATIC = Path(__file__).resolve().parent.parent / "static"
ROOT_FILES = ("index.html", "sw.js", "manifest.webmanifest")  # 서버(app/main.py)처럼 맨 위 주소에서 내보내는 파일


def build(out: Path, api: str) -> None:
    shutil.copytree(STATIC, out / "static", ignore=shutil.ignore_patterns(*ROOT_FILES))
    for name in ROOT_FILES:
        shutil.copy(STATIC / name, out / name)
    index = out / "index.html"
    html = index.read_text("utf-8")
    for name, value in (("api-base", api.rstrip("/")), ("ai-models", json.dumps(provider_list(), ensure_ascii=False))):
        empty = f'<meta name="{name}" content="" />'
        if html.count(empty) != 1:
            raise SystemExit(f"index.html에서 {empty} 를 찾지 못했어요")
        html = html.replace(empty, f'<meta name="{name}" content="{escape(value)}" />')
    index.write_text(html, "utf-8")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    build(Path(sys.argv[1]), sys.argv[2])
