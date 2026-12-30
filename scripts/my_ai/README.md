# 내 AI 만들기

[Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)(Apache 2.0)에 영어 문장 교정을 더 가르친 과정입니다. 모델과 학습 데이터는 저장소에 넣지 않습니다.

시험한 환경: Windows 11, Radeon RX 9070 XT(16GB), Python 3.12, ROCm 7.2.1용 PyTorch 2.9.1, llama.cpp b13833(Vulkan).

## 순서

작업 폴더(예: `~/english-hub-ai`)를 만들고 그 안에서 실행합니다. `S`는 이 폴더입니다.

1. `data/coedit.jsonl`: [CoEdIT](https://huggingface.co/datasets/grammarly/coedit)의 `train.jsonl`
2. `hf/Qwen3.5-4B/`: 원본 모델 파일 전부
3. `uv run --no-project --with lemminflect python S/prepare.py` → `data/train.jsonl`, `data/dev.jsonl`
4. `python S/train.py 400 out/lora` (PyTorch, transformers, peft가 있는 파이썬)
5. `python llama.cpp/convert_hf_to_gguf.py hf/Qwen3.5-4B --outtype q8_0 --outfile models/english-hub-base-Q8_0.gguf` (남이 변환한 파일은 층 이름이 달라 어댑터가 붙지 않습니다)
6. `python llama.cpp/convert_lora_to_gguf.py out/lora --base hf/Qwen3.5-4B --outtype f16 --outfile models/english-hub-lora.gguf`
7. `llama/`에 llama.cpp 실행 파일을 풀고, 저장소의 `start_my_ai.bat`을 실행

학습은 33분 걸렸습니다(400단계, 문장 6,000개 남짓).

## 결과

학습에 쓰지 않은 300문장을 앱과 같은 방식으로 교정(온도 0.2). 정답은 사람이 고친 문장입니다.

| | 원본 | 학습한 것 100% | **50% (앱이 쓰는 값)** |
|---|---|---|---|
| "자연스러움" 표시와 고친 문장이 앞뒤가 맞음 | 65% | 85% | **92%** |
| 사람과 똑같이 고침 | 20% | 39% | **38%** |
| 틀린 문장을 알아챔 | 64% | 82% | **74%** |
| 맞는 문장을 그대로 둠 | 83% | 60% | **77%** |

`evals/` 시험지(앱이 쓰는 설정으로 두 번): 풀이 100% · 95%, 교정 100% · 100%, 출제 67% · 87%.

- 원본도 시험지의 교정은 온도 0.2에서 100%였습니다. 학습으로 좋아진 것은 필요 이상으로 바꿔 쓰지 않는 것과 일관성이고, 맞는 문장까지 고치는 일은 조금 늘었습니다.
- 50%는 이 300문장과 시험지를 보고 고른 값이라 실제보다 조금 좋게 나왔을 수 있습니다.
- 학습한 것을 모든 일에 켜면 문제 만들기가 나빠져서 교정에만 켭니다.
- **문제 만들기와 단어 뜻은 믿기 어렵습니다.** 시험지의 출제 점수는 형식만 봅니다. 직접 읽어 보면 정답이 둘이거나 틀린 문제가 여럿 있고, 단어 뜻과 한국어 해설도 가끔 틀립니다. 이런 일에는 Gemini 같은 큰 모델을 쓰세요.

## 지킨 것

- 상용 AI의 출력으로 학습시키지 않았습니다. 정답은 사람이 고친 문장입니다.
- `evals/`의 문제와 다섯 단어 이상 겹치는 문장은 뺐습니다. 이 앱의 문제 은행도 쓰지 않았습니다.
- 내용을 바꾼 "고침"은 버리고 문법·철자·기능어만 고친 것을 남겼습니다.
- 한국어 해설은 사람이 쓴 자료가 없어서 가르치지 않았습니다. 해설 품질은 원본 모델 그대로입니다.

CoEdIT은 Apache 2.0으로 공개됐지만 그 안의 원래 말뭉치에는 따로 조건이 있을 수 있습니다. 만든 모델을 배포하거나 상업적으로 쓰려면 먼저 확인하세요.

## `fastsolve.py`

Windows용 ROCm PyTorch 2.9.1은 `solve_triangular`가 작은 행렬을 하나씩 풀어서 Qwen3.5의 계산 시간 98%를 씁니다. 같은 답을 행렬곱으로 구해 학습이 약 4배 빨라졌습니다. 값과 기울기가 원래 함수와 같은 것을 확인했습니다(상대 오차 약 10⁻¹⁶, float64).
