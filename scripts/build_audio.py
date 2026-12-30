"""문제 은행 듣기의 음성(mp3)을 만든다. 이미 있는 파일은 건너뛰고, 쓰지 않는 파일은 지운다.

대본(static/js/data/listening.js)을 고쳤으면 다시 돌린다. Node와 아래 모델 파일이 필요하다:
  kokoro-v1.0.onnx, voices-v1.0.bin  (https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.1)

실행: uv run --no-project --python 3.12 --with kokoro-onnx --with soundfile scripts/build_audio.py <모델 폴더>
(음성 도구는 여기서만 쓰고 앱에는 넣지 않는다: 의존하는 espeak-ng가 GPL이다)
"""

import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "static" / "audio"
INDEX = ROOT / "static" / "js" / "data" / "audio.js"
LETTERS = {"A.": "ˈA.", "B.": "bˈi.", "C.": "sˈi.", "D.": "dˈi."}  # 글자만 있으면 관사처럼 읽을 때가 있어서 발음을 적어 준다
STYLE = {"bm_george": 40}  # 목소리 값은 글 길이마다 다르다. 이 목소리는 한 글자짜리 값이 흐려서(C가 Z처럼 들린다) 보통 길이의 값을 쓴다
WORKERS = 4
_tts = None


def _start(folder: str) -> None:
    global _tts
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = max(1, (os.cpu_count() or 4) // 2 // WORKERS)
    session = ort.InferenceSession(str(Path(folder) / "kokoro-v1.0.onnx"), opts, providers=["CPUExecutionProvider"])
    _tts = Kokoro.from_session(session, str(Path(folder) / "voices-v1.0.bin"))


def _trim(x: np.ndarray, rate: int) -> np.ndarray:
    """앞뒤의 빈 소리를 짧게 자르고 크기를 맞춘다"""
    loud = np.flatnonzero(np.abs(x) > 0.01)
    x = x[max(0, loud[0] - int(rate * 0.05)):loud[-1] + int(rate * 0.12)]
    return x * (0.85 / np.abs(x).max())


def _make(clip: dict) -> float:
    import soundfile as sf
    lang = "en-gb" if clip["voice"].startswith("b") else "en-us"
    text = LETTERS.get(clip["text"])
    voice = clip["voice"]
    if text and voice in STYLE:
        style, row = _tts.get_voice_style(voice), STYLE[voice]
        voice = np.repeat(style[row:row + 1], len(style), 0)
    audio, rate = _tts.create(text or clip["text"], voice=voice, speed=1.0, lang=lang, is_phonemes=bool(text))
    audio = _trim(audio, rate)
    tmp = OUT / f"{clip['key']}.part"
    sf.write(tmp, audio, rate, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="VARIABLE", compression_level=0.6)
    tmp.replace(OUT / f"{clip['key']}.mp3")  # 도중에 끊겨도 반쯤 쓴 파일이 남지 않게
    return len(audio) / rate


def main(folder: str) -> None:
    clips = json.loads(subprocess.run(["node", str(ROOT / "scripts" / "lc_clips.mjs")], capture_output=True, check=True).stdout)
    OUT.mkdir(exist_ok=True)
    keys = {c["key"] for c in clips}
    for f in OUT.iterdir():
        if f.suffix == ".part" or (f.suffix == ".mp3" and f.stem not in keys):
            f.unlink()
    todo = [c for c in clips if not (OUT / f"{c['key']}.mp3").exists()]
    print(f"전체 {len(clips)}개 중 {len(todo)}개를 만들어요", flush=True)
    seconds = 0.0
    with ProcessPoolExecutor(WORKERS, initializer=_start, initargs=(folder,)) as pool:
        for i, s in enumerate(pool.map(_make, todo, chunksize=4), 1):
            seconds += s
            if i % 100 == 0:
                print(f"  {i}/{len(todo)}", flush=True)
    rows = "\n".join(f'  "{k}",' for k in sorted(keys))
    INDEX.write_text(f"// scripts/build_audio.py가 만든 파일. 직접 고치지 않는다\nexport const AUDIO = new Set([\n{rows}\n]);\n", "utf-8", newline="\n")
    size = sum(f.stat().st_size for f in OUT.glob("*.mp3"))
    print(f"끝: 새로 만든 음성 {seconds / 60:.1f}분, 전체 {len(keys)}개 {size / 2**20:.1f}MB")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
