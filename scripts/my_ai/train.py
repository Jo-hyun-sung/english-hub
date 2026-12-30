"""Qwen3.5-4B에 LoRA를 붙여 학습한다.  train/Scripts/python.exe train.py <단계 수> [결과 폴더]"""
import os; os.environ["USE_HUB_KERNELS"] = "NO"  # 윈도우에서는 안 돌아가는 커널을 자동으로 내려받지 않게
import json, math, random, sys, time, torch
from pathlib import Path
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer
import fastsolve; fastsolve.install()
STEPS, OUT = int(sys.argv[1]), Path(sys.argv[2] if len(sys.argv) > 2 else "out/lora")
BASE, BS, ACC, LR, MAXLEN = "hf/Qwen3.5-4B", 8, 2, 1e-4, 900
torch.manual_seed(7); random.seed(7)
dev = next(i for i in range(torch.cuda.device_count()) if "9070" in torch.cuda.get_device_name(i))  # 내장 그래픽을 고르지 않게
torch.cuda.set_device(dev)
tok = AutoTokenizer.from_pretrained(BASE); tok.pad_token = tok.pad_token or tok.eos_token
model = AutoModelForCausalLM.from_pretrained(BASE, dtype=torch.bfloat16, attn_implementation="sdpa").to(dev)
model.config.use_cache = False
model.gradient_checkpointing_enable({"use_reentrant": False})
names = sorted({n.split(".")[-1] for n, m in model.named_modules() if isinstance(m, torch.nn.Linear) and "visual" not in n and "lm_head" not in n})
print("LoRA 대상:", names, flush=True)
model = get_peft_model(model, LoraConfig(r=16, lora_alpha=32, lora_dropout=.05, target_modules=names, task_type="CAUSAL_LM", exclude_modules=".*(visual|lm_head).*",
                       layers_to_transform=list(range(16, 32)), layers_pattern="layers"))
model.print_trainable_parameters()

def enc(r):
    msgs = [{"role": "system", "content": r["system"]}, {"role": "user", "content": r["user"]}]
    p = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    a = tok(p, add_special_tokens=False)["input_ids"]
    b = tok(r["answer"], add_special_tokens=False)["input_ids"] + ([] if r["open"] else [tok.convert_tokens_to_ids("<|im_end|>")])
    return a + b, [-100] * len(a) + b
load = lambda n: [x for x in (enc(json.loads(l)) for l in open(f"data/{n}.jsonl", encoding="utf-8")) if len(x[0]) <= MAXLEN]
raw = [json.loads(l) for l in open("data/train.jsonl", encoding="utf-8")]
solve = [r for r in raw if r["kind"] == "solve"]; corr = [r for r in raw if r["kind"] == "correct"]
n_solve = min(len(solve), STEPS // 10)   # 원래 잘하는 풀이를 잊지 않을 만큼만
rows = corr[:STEPS * BS * ACC - n_solve * BS]
short, long = [enc(r) for r in rows], [enc(r) for r in solve[:n_solve * 2]]
train = short + long
devset = load("dev"); devset = [x for x in devset if len(x[0]) < 400][:120]

def batch(xs):
    n = max(len(a) for a, _ in xs); n += -n % 64   # 길이를 맞춰 커널 재컴파일을 줄인다
    ids = torch.full((len(xs), n), tok.pad_token_id); lab = torch.full((len(xs), n), -100); att = torch.zeros((len(xs), n), dtype=torch.long)
    for i, (a, l) in enumerate(xs): ids[i, :len(a)] = torch.tensor(a); lab[i, :len(l)] = torch.tensor(l); att[i, :len(a)] = 1
    return {"input_ids": ids.to(dev), "labels": lab.to(dev), "attention_mask": att.to(dev)}
def evaluate():
    model.eval(); s = n = 0
    with torch.no_grad():
        for i in range(0, len(devset), BS):
            b = batch(devset[i:i + BS]); k = (b["labels"] != -100).sum().item(); s += model(**b).loss.item() * k; n += k
    model.train(); return s / n
params = [p for p in model.parameters() if p.requires_grad]
opt = torch.optim.AdamW(params, lr=LR, weight_decay=.01)
t1 = time.time(); best, t0, tokens = evaluate(), time.time(), 0; print(f"dev 채점 {t0 - t1:.0f}초")
print(f"학습 전 dev loss {best:.4f}, 학습 {len(train)}개", flush=True)
mb = [list(range(i, i + BS)) for i in range(0, len(short) - BS + 1, BS)] + [[i, i + 1] for i in range(len(short), len(train) - 1, 2)]; random.shuffle(mb)
total = min(STEPS, len(mb) // ACC)
for step in range(total):
    lr = LR * min(1, (step + 1) / 20) * (.5 + .5 * math.cos(math.pi * step / total)); opt.param_groups[0]["lr"] = lr
    loss = 0
    for m in mb[step * ACC:(step + 1) * ACC]:
        b = batch([train[k] for k in m]); tokens += b["input_ids"].numel()
        l = model(**b).loss / ACC; l.backward(); loss += l.item()
    torch.nn.utils.clip_grad_norm_(params, 1.0); opt.step(); opt.zero_grad(set_to_none=True)
    if not math.isfinite(loss): sys.exit(f"손실이 {loss}이 되어 멈췄어요 (step {step})")
    if step < 4 or step % 10 == 9: print(f"step {step + 1}/{total} loss {loss:.4f} {tokens / (time.time() - t0):.0f} tok/s 남은 {(time.time() - t0) / (step + 1) * (total - step - 1) / 60:.0f}분 VRAM {torch.cuda.max_memory_allocated(dev) / 2**30:.1f}GB", flush=True)
    if (step + 1) % 100 == 0 or step + 1 == total:
        d = evaluate(); print(f"  dev loss {d:.4f}", flush=True)
        if d < best: best = d; model.save_pretrained(OUT); print("  저장", flush=True)
print(f"끝 {(time.time() - t0) / 60:.1f}분, 가장 좋은 dev loss {best:.4f}")
