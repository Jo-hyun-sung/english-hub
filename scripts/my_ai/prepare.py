"""CoEdIT(사람이 고친 영어 문장)에서 이 앱의 두 가지 일에 맞는 학습 자료를 만든다.
  교정: 앱의 교정 프롬프트 → {"is_natural", "corrected"} (한국어 해설은 사람이 쓴 자료가 없어서 학습하지 않는다)
  풀이: 고친 단어를 빈칸으로 뚫은 Part 5형 문제 10개 묶음 → {"answers"}. 오답 보기는 학습자가 실제로 쓴 틀린 말과 같은 단어의 다른 꼴
evals/의 문장과 같거나 비슷한 것은 뺀다.
실행 (작업 폴더에서): uv run --no-project --with lemminflect python <저장소>/scripts/my_ai/prepare.py"""
import difflib, json, random, re, sys
from pathlib import Path
from lemminflect import getAllInflections, getAllLemmas
R = Path(__file__).resolve().parents[2]; random.seed(7)  # 저장소
src = (R / "app/prompts.py").read_text("utf-8"); ns = {}; exec(src, ns)
norm = lambda s: re.sub(r"[^a-z ]", "", s.lower()).split()
ev = [x[0] for x in json.loads((R / "evals/sentences.json").read_text("utf-8"))] + [x[2] for x in json.loads((R / "evals/sentences.json").read_text("utf-8")) if x[2]]
ev += [q[0].replace("-------", q[2]) for q in json.loads((R / "evals/questions.json").read_text("utf-8"))]
grams = {tuple(w[i:i + 5]) for e in ev for w in [norm(e)] for i in range(max(1, len(w) - 4))}
leak = lambda s: any(tuple(w[i:i + 5]) in grams for w in [norm(s)] for i in range(max(1, len(w) - 4)))
tidy = lambda s: re.sub(r"\s+([,.!?;:'])", r"\1", re.sub(r"\s+", " ", s)).strip()
pairs, seen = [], set()
for line in open("data/coedit.jsonl", encoding="utf-8"):
    d = json.loads(line)
    if d["task"] != "gec": continue
    a, b = tidy(d["src"].split(":", 1)[1]), tidy(d["tgt"])
    n = len(b.split())
    if not 5 <= n <= 28 or not re.match(r"^[A-Z\"'I].*[.!?]\"?$", b) or len(re.findall(r"[.!?](\s|$)", b)) != 1 or b in seen or leak(a) or leak(b): continue
    if re.search(r"https?:|[\[\]{}<>|]|[^\x20-\x7e]", a + b): continue
    seen.add(b); pairs.append((a, b))
random.shuffle(pairs)
def edits(a, b):
    x, y = a.split(), b.split()
    return x, y, [o for o in difflib.SequenceMatcher(None, x, y, False).get_opcodes() if o[0] != "equal"]
gec, cloze = [], []
FUNC = [["in", "on", "at", "by", "for", "to", "of", "with", "from", "during", "until"], ["a", "an", "the"], ["and", "but", "so", "because", "although", "if", "while"], ["who", "which", "whose", "where", "what"],
        ["he", "his", "him", "himself"], ["she", "her", "hers", "herself"], ["they", "their", "them", "themselves"], ["much", "many", "few", "little"]]
def forms(w):
    out = set()
    for pos, ls in getAllLemmas(w.lower()).items():
        for l in ls:
            for fs in getAllInflections(l).values(): out |= set(fs)
    return out
SMALL = {w for g in FUNC for w in g} | set("""i you we it me us my your our its this that these those is are was were be been being am do does did have has had will would can could
    may might must should shall not no any some all more most very too also as than then there here into onto over under about after before since through between among against without within up down out off
    or nor yet when how why whom whether one ones other another others each every such own to it's don't doesn't didn't""".split())
bare = lambda w: re.sub(r"[^a-z']", "", w.lower())
lemmas = lambda w: {l for ls in getAllLemmas(w).values() for l in ls} | {w}
def grammar_only(x, y, ops):
    """낱말의 꼴·철자·기능어만 고쳤는지. 내용이 되는 말을 넣거나 빼거나 다른 말로 바꾼 '고침'은 버린다"""
    for _, i, j, k, l in ops:
        old, new = ([w for w in map(bare, part) if w and w not in SMALL] for part in (x[i:j], y[k:l]))
        if len(old) != len(new):
            if "".join(old) != "".join(new): return False      # every day → everyday 는 괜찮다
            continue
        if any(not lemmas(o) & lemmas(n) and difflib.SequenceMatcher(None, o, n).ratio() < .7 for o, n in zip(old, new)): return False
    return True
dropped = []
for a, b in pairs:
    x, y, ops = edits(a, b)
    if not grammar_only(x, y, ops): dropped.append((a, b)); continue
    size = sum(max(o[2] - o[1], o[4] - o[3]) for o in ops)
    if norm(a) == norm(b):
        if a == b: gec.append((b, b))
        continue                                   # 문장부호만 고친 것은 이 앱이 다루는 실수가 아니다
    if size <= max(3, len(y) // 3): gec.append((a, b))
    if len(ops) and random.random() < .9:          # Part 5형: 한 단어만 바꾼 곳 하나
        for o in ops:
            if o[0] == "replace" and o[2] - o[1] == 1 == o[4] - o[3]:
                bad, good = (re.sub(r"[^A-Za-z]", "", w) for w in (x[o[1]], y[o[3]]))
                if not good or not bad or bad.lower() == good.lower() or o[3] == 0 or good[0].isupper(): continue
                grp = next((g for g in FUNC if good.lower() in g), None)
                pool = set(grp or forms(good)) - {good.lower(), bad.lower()}
                if len(pool) < 2: continue
                # 같은 문장에 정답이 둘이 되지 않게, 함수어는 사람이 고친 자리만 믿고 보기는 틀린 말 + 다른 꼴로 한다
                ch = [good, bad.lower(), *random.sample(sorted(pool), 2)]
                random.shuffle(ch)
                cloze.append((" ".join(y[:o[3]] + [y[o[3]].replace(good, "-------")] + y[o[3] + 1:]), ch, ch.index(good))); break
fixed = [p for p in gec if p[0] != p[1]]
clean = [(b, b) for _, b in random.sample(fixed, len(fixed) // 2)] + [p for p in gec if p[0] == p[1]]
rows = []
for a, b in fixed + clean:
    rows.append({"kind": "correct", "system": ns["CORRECT_SYSTEM"], "user": f"Conversation context: (none)\nLearner's sentence: {a}",
                 "answer": f'{{"is_natural": {"true" if a == b else "false"}, "corrected": {json.dumps(b)}, "explanation_ko": "', "open": True})
random.shuffle(rows)
solve = []
for i in range(0, len(cloze) - 9, 10):
    qs = cloze[i:i + 10]
    listing = "\n\n".join(f"Q{k + 1}. {q}\n" + "\n".join(f"  {j}) {c}" for j, c in enumerate(ch)) for k, (q, ch, _) in enumerate(qs))
    solve.append({"kind": "solve", "system": ns["SOLVER_SYSTEM"], "user": f"Choose the word or phrase that best completes each sentence.\n\nQuestions:\n{listing}",
                  "answer": json.dumps({"answers": [z for *_, z in qs]}), "open": False})
dev = rows[:300] + solve[:25]; train = rows[300:] + solve[25:]; random.shuffle(train)
devtext = {r["user"].split("sentence: ")[1] for r in rows[:300]} | {json.loads(r["answer"] + '"}')["corrected"] for r in rows[:300]}
train = [r for r in train if r["kind"] == "solve" or not ({r["user"].split("sentence: ")[1], json.loads(r["answer"] + '"}')["corrected"]} & devtext)]
for n, d in (("train", train), ("dev", dev)): Path(f"data/{n}.jsonl").write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in d), "utf-8")
print("pairs", len(pairs), "fixed", len(fixed), "clean", len(clean), "cloze", len(cloze), "train", len(train), "dev", len(dev))
print("버린 고침", len(dropped)); [print("  X", *d, sep="\n    ") for d in dropped[:8]]
for q in cloze[:14]: print(q)
for r in rows[:6]: print(r["user"].split("sentence: ")[1], "=>", r["answer"])
