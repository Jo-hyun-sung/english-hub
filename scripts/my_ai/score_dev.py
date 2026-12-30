"""검증 300문장(학습에 쓰지 않음)으로 교정을 채점: 앱과 같은 방식으로 묻는다. devscore.py <이름>"""
import asyncio, json, os, re, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2])); sys.stdout.reconfigure(encoding="utf-8")
from app import llm, prompts
from app.schemas import Correction
rows = [json.loads(l) for l in open("data/dev.jsonl", encoding="utf-8")]; rows = [r for r in rows if r["kind"] == "correct"]
norm = lambda s: re.sub(r"[^a-z0-9' ]", "", s.lower()).split()
async def main(name):
    gate = asyncio.Semaphore(8); out = []; t = time.time()
    async def one(r):
        src = r["user"].split("sentence: ")[1]; want = json.loads(r["answer"] + '"}')
        async with gate:
            try: c = await llm.ask_json(prompts.CORRECT_SYSTEM, r["user"], Correction)
            except Exception as e: out.append(dict(src=src, err=str(getattr(e, "detail", e))[:200])); return
        out.append(dict(src=src, want=want["corrected"], nat=want["is_natural"], got=c.corrected, got_nat=c.is_natural, ko=c.explanation_ko,
                        flag=c.is_natural == want["is_natural"], exact=norm(c.corrected) == norm(want["corrected"]), consistent=c.is_natural == (norm(c.corrected) == norm(src))))
    await asyncio.gather(*map(one, rows))
    ok = [o for o in out if "err" not in o]; bad = [o for o in ok if not o["nat"]]; good = [o for o in ok if o["nat"]]
    pc = lambda xs, k: f"{100 * sum(x[k] for x in xs) / max(1, len(xs)):.0f}%"
    print(f"{name}: 응답 {len(ok)}/{len(rows)}, 표시와 문장이 앞뒤가 맞음 {pc(ok, 'consistent')}, 틀린 문장 {len(bad)}개 알아챔 {pc(bad, 'flag')}·사람과 똑같이 고침 {pc(bad, 'exact')}, 맞는 문장 {len(good)}개 그대로 둠 {pc(good, 'flag')}, {time.time() - t:.0f}초")
    Path(f"out/dev-{name}.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), "utf-8")
    if len(ok) < len(rows): print("오류 예:", next(o["err"] for o in out if "err" in o))
if key := os.environ.get("EVAL_KEY"):   # 없으면 앱처럼 LOCAL_AI_URL을 쓴다
    p, model = llm.provider_of(key), os.environ["EVAL_MODEL"]; p.models_to_try = lambda choice: [model]; llm.user_key.set(key)
asyncio.run(main(sys.argv[1]))
