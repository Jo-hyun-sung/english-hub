# English Hub

[![CI](https://github.com/Jo-hyun-sung/english-hub/actions/workflows/ci.yml/badge.svg)](https://github.com/Jo-hyun-sung/english-hub/actions/workflows/ci.yml)
![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![Gemini](https://img.shields.io/badge/Google%20Gemini-free%20tier-4285F4?logo=google&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8)
![License](https://img.shields.io/badge/license-MIT-green)

**AI와 함께 토익 · 회화 · 영문 해석 · 단어를 매일 공부하는 웹 앱**

### 👉 바로 쓰기: **https://jo-hyun-sung.github.io/english-hub/**

설치와 가입 없이 주소만 열면 됩니다. 문제 은행 · 단어 · 문법 · 모의고사는 AI 키 없이도 쓸 수 있습니다.

하루 학습 코스 하나만 따라가면 단어 → 복습 → 토익 RC/LC → 회화(또는 해석)를 끝낼 수 있게 설계했습니다. 문제와 대화는 Gemini(무료 티어) · Claude · ChatGPT 중 연결한 AI로 만들고, AI가 만든 문제는 **다른 AI 호출이 직접 풀어 보고 정답이 맞을 때만** 보여 줍니다.

<p align="center"><img src="docs/demo.gif" width="860" alt="시연: 첫 방문 안내 → 오늘의 단어 → 문법 레슨 → 토익 문제와 질문하기 → 예상 점수 → 유튜브 자막 가져오기"></p>
<p align="center"><sub>첫 방문 안내 → 오늘의 단어 → 문법 레슨 → 토익 Part 5와 "이 문제 질문하기" → 홈의 예상 점수 → 유튜브 자막 가져오기 (실제 Gemini 응답 그대로)</sub></p>

| 홈 · 오늘의 학습 | 토익 연습 (채점 후) |
|---|---|
| ![홈](docs/home.png) | ![토익](docs/toeic.png) |
| **AI 회화 · 자동 교정** | **영문 해석 · 내 해석 채점** |
| ![회화](docs/speaking.png) | ![해석](docs/reading.png) |
| **오늘의 단어** | **기록 (다크 모드)** |
| ![단어](docs/words.png) | ![기록](docs/records-dark.png) |

<p align="center"><img src="docs/mobile.png" width="260" alt="모바일 화면"></p>

## 주요 기능

- **👋 처음 쓰는 사람도 바로**: 첫 방문 때 1분 안내(닉네임 → 목표 → 수준·하루 단어 수 → AI 연결)를 거치면 목표에 맞춘 '시작 가이드' 3단계가 홈에 생겨요. 설정에서 다시 볼 수 있어요.
- **🔑 AI 키 없이도 쓸 수 있음**: 토익 문제 은행(전 파트), 보스전, 레벨 테스트와 모의고사, 받아쓰기, 문법 레슨 18개, 토익 필수 단어 240개(12개 주제), 단어 복습은 AI 없이 동작해요. 키가 없으면 홈의 '오늘의 학습'은 회화 대신 문법 레슨이 들어간 코스로 바뀌고, 단어는 뜻을 직접 적어 단어장에 넣을 수 있어요.
  - **문제 은행**: RC 342문제(Part 5 120 · Part 6 18지문 · Part 7 18지문 · Part 7 다중 지문 12세트), LC 210문제(Part 1 30 · Part 2 72 · Part 3 18세트 · Part 4 18세트). 직접 쓴 고정 문제이고, 고른 난이도의 안 푼 문제부터 나와요. 실제 시험처럼 표를 보고 답하는 듣기 문제와 문장이 들어갈 위치를 고르는 독해 문제도 있어요. AI를 연결했을 때도 골라 풀 수 있어요.
- **원하는 AI 연결**: 설정 → AI 연결에서 Gemini(무료) · Claude · ChatGPT · OpenRouter 키를 넣을 수 있어요. 여러 개를 넣어 두고 골라 쓰고, Gemini 말고는 모델도 고를 수 있어요. 키는 그 브라우저에만 저장되고(백업 파일에도 안 들어감) 요청 헤더로만 서버에 전달돼요. 저장 전에 생성 사용량이 들지 않는 호출로 키를 확인해요.
- **홈 · 오늘의 학습**: 닉네임 인사, 5단계 코스(토익은 날마다 다른 파트), 다음에 할 일 버튼 하나, 단계별 XP, 목표 점수 D-day, 주간 공부 시간
- **🧭 주간 플랜**: 약한 유형·RC/LC 정답률·공부 시간·발음 기록을 분석해 7일 계획을 짜요. AI가 없으면 앱이 직접 기본 계획을 짜요. 홈에서 오늘 할 일을 체크하고 [시작]으로 바로 해당 연습으로 이동해요.
- **단어**: 토익 필수 단어(내장) 또는 AI가 고른 오늘의 단어 → 카드 → 퀴즈(틀리면 다시 출제) → 간격 반복 복습(SM-2 변형), 단어장 검색·수정·삭제 되돌리기, 60초 스피드런
  - **주제별 단어**: 사무·회의, 인사·채용, 여행·출장 등 12개 주제의 단어표에서 골라 넣거나 그 주제로 오늘의 단어를 시작해요.
  - **틀린 문제 → 단어장**: 토익에서 틀린 문제의 핵심 어휘를 정답을 채운 예문과 함께 자동 저장하고 다음 날부터 복습해요(설정에서 끌 수 있음).
- **📘 문법 레슨**: 문법을 잘 모르는 사람을 위한 4단계 18개 레슨(직접 쓴 고정 내용이라 정확하고 AI 사용량이 들지 않음). 레슨마다 설명 → 자주 하는 실수 → 해석할 때 → 확인 문제 → 써 보기(AI 확인) → 토익 연습 순서로 진행해요.
  - **읽기·쓰기·토익과 연결**: 레슨에서 그 문법이 들어간 지문을 만들어 해석하거나, 그 문법을 써야 하는 영작 과제를 받거나, 해당 유형의 Part 5 문제를 풀 수 있어요. 반대로 해석 분석의 핵심 문법, 영작 첨삭 항목, 틀린 토익 문제에서도 관련 레슨으로 바로 가요.
- **토익**
  - **❓ 이 문제 질문하기**: 채점한 문제마다 AI 튜터에게 이어서 물어볼 수 있어요("내 답은 왜 틀렸어요?", "비슷한 문제 하나 더"). 튜터는 그 문제·보기·지문·대본만 보고 답하고, 한 문제에 5번까지 물어볼 수 있어요.
  - **📈 예상 점수 실시간 업데이트**: 모의고사를 따로 보지 않아도 평소 푼 문제로 LC·RC 예상 점수와 범위(±)를 계속 계산해요. 최근 문제일수록 크게 반영하고, 쉬운 난이도 문제는 낮게 보며, 시험 기록이 있으면 함께 섞어요. 세트를 풀 때마다 점수 변화를 알려 주고 홈에 이번 주 변화가 보여요(AI를 쓰지 않음).
  - **LC Part 1 사진 묘사**: 샘플 사진이나 내 사진을 Gemini가 직접 보고 문제를 만들고, 다른 호출이 같은 사진으로 정답을 다시 확인해요. 정답 위치는 서버가 무작위로 정해요.
  - **LC 음성**: 문제 은행의 듣기는 미리 만든 자연스러운 음성(미국·영국, 남녀 네 목소리)으로, AI가 새로 만든 문제는 브라우저 음성으로 읽어요. 자막과 속도 조절을 쓸 수 있어요
  - **듣기 속도 자동 조절**: 최근 LC 정답률이 85% 이상이면 0.1배 빠르게, 40% 이하면 느리게(0.8~1.2배)
  - RC Part 5·6·7: 난이도와 집중 유형을 고를 수 있음
  - **Part 7 다중 지문**: 이메일·공지·표처럼 이어지는 지문 2~3개를 함께 읽고 푸는 세트(문제 은행에서만 나와요)
  - 받아쓰기: 단어 단위 비교
  - 레벨 테스트 · 미니 모의고사: 타이머, 예상 점수, 파트별 분석, 목표에 맞춘 학습량 추천
  - **실전 모의고사**: 실제 토익처럼 200문제(LC 100 · RC 100)를 120분 동안 풀고 듣기는 한 번만 들어요. 문제 은행에서 난이도를 섞어 뽑아서 AI 없이 바로 시작해요. 듣기 세트는 아직 많지 않아서 두 번째부터는 겹치는 문제가 많아요.
  - **시험 다시 보기**: 채점한 시험은 최근 3개까지 남아서 나중에 다시 열어 해설을 읽고, 틀린 문제만 보고, 음성을 다시 들을 수 있어요. 시험 중에 [듣기 이어서 재생]을 누르면 실제 시험처럼 듣기가 차례로 나와요.
  - **시험 이어 풀기**: 시험 중 새로고침하거나 창을 닫아도 답·남은 시간·들은 횟수가 남아요(시간은 계속 흘러요). 예상 점수는 난이도를 보정하고, 레벨 테스트는 난이도를 중급으로 고정해요.
  - 오답 노트: 파트·유형별로 골라 풀고, 서로 다른 날 두 번 연속 맞히면 빠져요. 시험에서 답하지 않은 문제는 넣지 않아요. 약점 유형 보스전
- **회화**: 상황별 롤플레이(스트리밍 응답), 🎤 음성 입력, 보낸 문장 자동 교정, 오늘의 단어 미션, 대화 기록, 표현 노트
  - **대화 리포트**: 대화를 끝내면 점수, 잘한 점, 고쳐 말할 문장, 다음에 써 볼 표현을 정리해 줘요. 미션 단어 사용 여부는 AI 판단이 아니라 실제 문장에서 다시 확인해요.
  - **🎤 따라 말하기(쉐도잉)**: 리포트, 표현 노트, 단어 카드 예문을 말하면 음성 인식 결과를 단어 단위로 비교해 점수를 매겨요.
  - **🎯 발음 연습**: 따라 말하기에서 잘 인식되지 않은 단어를 모아 다시 연습하고, 자주 막히는 소리(R/L, TH, V/B, F/P, Z, 끝 자음, 강세)별 요령을 보여 줘요.
- **📥 내 글 · 자막 가져오기**: 기사나 유튜브 스크립트·자막 파일(SRT/VTT)을 붙여 넣으면 시간 표시와 [음악] 같은 표시를 지우고 문장으로 나눠요. 단어를 누르면 뜻, 문장마다 듣기와 구조 분석, 처음부터 이어 듣기, 내 단어장 단어 표시, AI가 고른 '이 글의 외울 단어'(글에 실제로 있는 단어만 남김)를 바로 단어장에 넣을 수 있어요. 읽은 위치를 기억해요.
- **해석**: 끊어 읽기와 문장 성분 색 표시, 직독직해, 문법 포인트, 내 해석 AI 채점, 오늘의 단어로 지문 만들기
- **✍️ 영작 첨삭**: 이메일 답장·의견·상황 묘사·자유 쓰기 과제 → 점수, 고친 글 비교, 고칠 곳(표현 노트 저장), 더 좋은 표현, 구성 평가, 모범 답안
- **기록**: 지난주 대비 KPI, 7일 공부 시간, 1년 학습 잔디, 유형별 정답률과 약점 바로 연습, 점수 추이, 배지 18개
- **어디서나**: 화면의 영어 단어를 더블클릭하면 뜻 찾기 → 단어장 저장. 라이트/다크/시스템 테마, 모바일 하단 탭, 키보드 단축키
- **🔔 학습 알림**: 정한 시간까지 공부 기록이 없으면 알려 줘요. 앱이 열려 있을 때는 정확히, 설치한 앱에서는 창을 닫아도 브라우저의 주기적 백그라운드 동기화로 확인해요.
- **앱 설치(PWA)**: 바탕화면이나 홈 화면에 설치할 수 있어요. 서비스 워커가 화면 파일을 캐시해서 오프라인에서도 단어 복습과 기록을 볼 수 있어요(AI 응답은 캐시하지 않음).
- **🔄 기기 사이 동기화**: 설정에서 켜면 휴대폰과 PC의 기록을 하나로 합쳐요. 가입 없이 코드 하나로 연결하고, 기록은 브라우저에서 암호화해서 서버는 내용을 읽을 수 없어요. 두 기기에서 따로 공부해도 늘어난 기록을 모두 더해요.
- **오류에 강하게**: Gemini 무료 모델이 혼잡하면 다른 모델로 자동 대체하고, 그래도 실패하면 [다시 시도] 버튼을 보여 줘요. 오프라인이 되면 안내 배너가 떠요.

## 구조

```
english-hub/
├─ app/                      FastAPI 백엔드
│  ├─ main.py                앱 생성, /api/health, 정적 파일
│  ├─ llm.py                 AI 호출 창구: 키 모양으로 회사 결정, 모델 자동 대체, 오류 → 한국어 HTTP 응답
│  ├─ providers/             gemini · claude · chatgpt · openrouter · local(내 컴퓨터) (회사별 요청 모양과 오류)
│  ├─ schemas.py             요청/응답 pydantic 모델 (입력 길이 제한 포함)
│  ├─ prompts.py             모든 프롬프트
│  ├─ verify.py              생성된 문제를 두 번째 AI 호출로 풀어 보고 검증
│  └─ routers/               coach · conversation · reading · sync · toeic · vocabulary
├─ static/                   프레임워크 없는 프론트엔드 (ES 모듈)
│  ├─ index.html
│  ├─ css/app.css            디자인 토큰, 공통 컴포넌트, 라이트·다크
│  ├─ css/views.css          화면별 스타일
│  └─ js/
│     ├─ main.js             시작점
│     ├─ core/               store(localStorage) · router(#/view/tab) · api · ui · speech · srs · textdiff · shadow · progress · charts · icons · bank · predict · course · weekplan · dictionary
│     └─ views/              home · words · grammar · toeic(+questions, listening, exam, boss) · speaking(+pron) · reading(+writing) · plan · records · settings · lookup(+wordform)
│  ├─ sw.js · manifest.webmanifest · icons/   PWA
├─ tests/                    pytest(가짜 LLM으로 API 계약 검증) · tests/js(프론트 순수 로직 node:test)
├─ evals/                    AI 시험지: 여러 AI를 같은 문제로 채점해 비교
├─ .github/workflows/ci.yml  push마다 백엔드·프론트 테스트 자동 실행
└─ scripts/                  check_models(Gemini 모델 목록) · build_pages(GitHub Pages용 화면 묶음) · build_audio(문제 은행 듣기 음성) · my_ai(내 AI 학습)
```

```
브라우저 ──fetch/stream──▶ FastAPI 라우터 ──▶ llm.ask_json(스키마) ──▶ Gemini · Claude · ChatGPT · OpenRouter
   │                              │                    └─ Gemini는 실패 시 다음 모델로 대체
   │                              └─ verify.py: 정답 검증용 호출 ──▶ 같은 AI
   ├─ localStorage (학습 기록)
   └─ 동기화를 켠 사람만: 암호화한 기록 ──▶ /api/sync ──▶ Postgres (서버는 풀 수 없음)
```

### AI 문제 검증

LLM이 만든 객관식 문제는 가끔 정답이 틀리거나 정답이 두 개입니다. 그래서:

1. 생성 호출이 구조화된 JSON(response schema)으로 문제를 만듭니다.
2. 검증 호출은 정답을 모르는 상태에서 같은 문제를 풉니다.
3. 두 답이 같은 문제만 남깁니다. 남은 문제가 절반보다 적으면 검증 배지 없이 원래 문제를 보여 줍니다.
4. 그래도 이상한 문제는 사용자가 🚩 신고할 수 있고, 신고한 문제는 통계와 오답 노트에서 빠집니다.

## 기술 스택

- **백엔드**: Python 3.13, FastAPI, google-genai, anthropic, openai, pydantic, uv
- **프론트엔드**: Vanilla JS (ES 모듈, 빌드 단계 없음), SVG 차트·아이콘 직접 구현, Web Speech API(TTS/STT), Pretendard
- **테스트**: pytest + httpx(백엔드 118개), node:test(프론트 로직 79개), GitHub Actions CI, Playwright로 실제 브라우저 E2E 확인

## 실행

1. https://aistudio.google.com/apikey 에서 무료 API 키를 만듭니다.
2. PowerShell에서 키를 사용자 환경 변수로 저장합니다 (한 번만 하면 되고, 저장한 뒤 터미널을 새로 엽니다):
   ```powershell
   [Environment]::SetEnvironmentVariable("GEMINI_API_KEY", "여기에_키", "User")
   ```
3. `start.bat`을 실행합니다. 직접 실행하려면 `uv run uvicorn app.main:app --port 8765`을 입력합니다. 그다음 http://localhost:8765 에 접속합니다.
   - 휴대폰에서 쓰려면 `start_mobile.bat`을 실행하고, 같은 와이파이에서 화면에 나온 주소로 접속합니다.

키를 환경 변수에 넣지 않아도 서버는 켜져요. 그때는 각 사용자가 화면의 **설정 → AI 연결**에서 자기 키를 넣으면 됩니다. 여러 사람이 같이 쓰는 서버라면 `REQUIRE_USER_KEY=1`을 설정해서 서버 키를 쓰지 않고 각자 키만 쓰게 할 수 있어요.

기본 모델은 `gemini-3.5-flash-lite`입니다(응답 3~6초). 혼잡하면 3.1-flash-lite → 3.6-flash → 3.5-flash 순서로 자동 대체됩니다. 다른 모델을 쓰려면 `uv run python scripts/check_models.py`로 목록을 보고 `GEMINI_MODEL`을 설정하세요.

### AI 고르기

| AI | 요금 | 고를 수 있는 모델 |
|---|---|---|
| Gemini | 무료 등급 | 자동 (혼잡하면 다음 모델로) |
| Claude | 쓴 만큼 | `claude-opus-5-6`(기본) · `claude-sonnet-5-6` · `claude-haiku-5-5` |
| ChatGPT | 쓴 만큼 | `gpt-6.2-sol`(기본) · `gpt-6.1-terra` · `gpt-6-luna` |
| OpenRouter | 무료 모델 · 쓴 만큼 | 무료 모델 자동(기본, 하루 50번) · `deepseek-v4.1-flash` · `mistral-large-4-0` · `grok-4.7` |

Claude Pro나 ChatGPT Plus 같은 구독과 API 요금은 별개입니다. 계정 로그인으로 연결하는 방식은 쓰지 않습니다. Anthropic은 다른 앱이 Claude 구독 로그인을 쓰는 것을 [허용하지 않고](https://code.claude.com/docs/en/legal-and-compliance), ChatGPT 로그인으로 구독 사용량을 쓰는 기능은 [승인된 앱](https://developers.openai.com/siwc/quickstart)만 쓸 수 있기 때문입니다(2026년 12월 기준).

### AI 시험지

어떤 AI가 이 앱에 맞는지 같은 문제로 채점합니다(토익 풀이 40문제, 문장 교정 30문장, 문제 만들기 15개). AI를 37번 부르므로 유료 키는 요금이 조금 나옵니다.

```powershell
$env:EVAL_KEY = "내 키"; uv run python -m evals.run
```

직접 만든 AI를 채점하는 방법은 `evals/run.py` 맨 위에 있습니다. `evals/`의 문제는 AI 학습 자료에 넣지 마세요.

### 내 컴퓨터의 AI

그래픽카드가 있으면 키 없이 내 컴퓨터에서 AI를 돌릴 수 있습니다. 요금과 하루 한도가 없고, 쓴 글이 밖으로 나가지 않습니다. `start_my_ai.bat`이 AI와 앱을 함께 켭니다.

모델은 Qwen3.5-4B(Apache 2.0)이고, 사람이 고친 영어 문장 6,000개쯤으로 문장 교정을 더 가르쳤습니다. 문장 교정과 회화에 알맞고, 새 문제 만들기와 단어 뜻은 틀릴 때가 많아 Gemini를 권합니다. 만드는 방법과 채점 결과는 [scripts/my_ai](scripts/my_ai/README.md)에 있습니다. 모델 파일은 커서 저장소에 없습니다.

OpenAI Responses API와 같은 모양의 다른 서버를 쓰려면 앱을 켤 때 `LOCAL_AI_URL`에 주소를 넣습니다. `REQUIRE_USER_KEY=1`인 서버에서는 쓰지 않습니다.

## 사이트로 열기 (배포)

화면과 AI 서버를 따로 올립니다. 둘 다 무료입니다.

| | 하는 일 | 특징 |
|---|---|---|
| **GitHub Pages** | 화면, 문제 은행, 모의고사, 단어, 문법 | 잠들지 않아서 바로 열림 |
| **[Render](https://render.com)** | AI 기능(문제 생성, 회화, 첨삭) | 15분 동안 안 쓰면 잠들고, 켜지는 데 1분쯤 걸림 |

**AI 서버 (Render)**: 설정은 `render.yaml`에 들어 있습니다.

1. Render에 GitHub 계정으로 로그인하고 **New → Blueprint**에서 이 저장소를 고릅니다.
2. **Apply**를 누르면 몇 분 뒤 `https://….onrender.com` 주소가 생깁니다. 그 뒤로는 `main`에 올린 내용이 CI를 통과하면 자동으로 반영됩니다.
3. `render.yaml`의 `ALLOWED_ORIGINS`에 화면 주소를 적습니다. 여기 적힌 주소의 화면만 이 서버를 부를 수 있습니다.

**화면 (GitHub Pages)**

1. 저장소의 **Settings → Pages → Source**를 **GitHub Actions**로 바꿉니다.
2. `.github/workflows/ci.yml`의 `build_pages` 줄에 AI 서버 주소를 적습니다. `main`에 올린 내용이 테스트를 통과하면 `https://아이디.github.io/저장소이름/`에 올라갑니다.

**동기화 DB (선택)**: 넣지 않으면 동기화만 꺼지고 나머지는 그대로 동작합니다.

1. [Neon](https://neon.com) 같은 곳에서 무료 Postgres를 만들고 연결 주소(`postgresql://…`)를 복사합니다.
2. Render의 서비스 → **Environment**에서 `DATABASE_URL`에 붙여 넣습니다. 비밀번호가 들어 있으니 저장소나 채팅에 올리지 않습니다.

- 공개 사이트에서는 서버 키를 쓰지 않습니다(`REQUIRE_USER_KEY=1`). 방문자는 토익 문제 은행·모의고사·단어·문법·복습을 바로 쓰고, AI 기능은 설정에서 자기 키를 넣어 씁니다.
- 학습 기록은 각자의 브라우저에 저장됩니다. `localhost`에서 쌓은 기록은 설정의 백업 내려받기 → 사이트에서 백업 불러오기로 옮깁니다.
- 주소가 바뀌면 기록이 따라오지 않으므로 동기화나 백업 파일로 옮깁니다.
- 화면은 AI 서버를 기다리지 않습니다. 내 키를 넣은 사람이 화면을 열면 미리 깨우고, 그래도 늦으면 "AI 서버를 켜는 중"이라고 알려 줍니다.

## 테스트

```bash
uv run pytest                          # 백엔드
node --test tests/js/*.test.mjs        # 프론트엔드 순수 로직 (Node 22+)

# 화면 e2e (처음 한 번: uv sync --group e2e && uv run playwright install chromium)
uv run pytest -m e2e
```

- **백엔드**: 실제 API를 부르지 않고 가짜 LLM으로 확인합니다.
  - 각 엔드포인트의 응답 형태
  - 정답 검증에서 문제를 버리는 로직
  - 대화 리포트의 미션 단어 재확인
  - 오류 코드 변환, 입력 검증(422), 스트리밍 응답
  - 동기화: 실제 Postgres로 판 번호 충돌과 동시 저장 확인 (`TEST_DATABASE_URL`이 있을 때만)
  - 회사별 요청: 로컬 가짜 서버에 진짜 SDK로 요청을 보내 주소·키·모델·스키마·사진·스트리밍을 확인
- **프론트엔드**: 받아쓰기·따라 말하기 채점(LCS 단어 비교)과 간격 반복 일정 계산, 문제 은행 전 파트의 형식과 고르는 순서, AI 키 보관, 두 기기의 기록 합치기, 문제 은행의 모든 듣기 줄에 음성 파일이 있는지를 확인합니다.
  - 이 테스트에서 '쉬움'과 '알아요'의 첫 복습 간격이 같던 버그를 찾아 고쳤습니다.
- **화면 e2e (Playwright)**: 테스트 안에서 서버를 띄우고 실제 브라우저로 끝까지 눌러 봅니다. AI 응답은 `tests/e2e/fake_ai.py`의 고정 응답이라 키 없이, 항상 같은 결과로 돕니다.
  - 첫 방문 안내 → 닉네임·목표·수준 → 홈 시작 가이드
  - 내장 토익 단어로 카드 → 퀴즈 → 완료 (AI 호출이 0번인지 확인)
  - 토익 Part 5 생성·채점 → 틀린 문제 단어 저장 → 이 문제 질문하기 → 예상 점수 알림
  - 유튜브 자막 붙여 넣기 → 시간 표시 정리 → 단어 뜻 · 문장 분석 → 글에 없는 단어를 걸러 낸 외울 단어
  - 탭 두 개에서 번갈아 공부해도 기록이 모두 남는지, 저장 실패를 알리는지
  - 모의고사 중 새로고침 → 이어 풀기 → 난이도를 보정한 점수
  - 단어 수정·삭제 되돌리기, 오답 노트 거르기와 졸업
  - 키 없이 문제 은행으로 모든 파트 연습 · 레벨 테스트 · 모의고사 · 받아쓰기 · 보스전, 여러 AI 키를 넣고 바꿔 쓰기
  - 두 기기를 동기화 코드로 연결해 따로 공부한 기록 합치기, 한 기기에서 모두 지워도 다른 기기는 그대로인지
  - 채점한 시험을 나갔다 와도 다시 보기, 만점이면 990점, 답하지 않은 문제는 오답 노트에 넣지 않기, 듣기 이어서 재생
  - 날마다 다른 파트가 나오는 오늘의 코스, 받아쓰기 교정, 보스전 타이머, AI 없이 단어 넣기와 주간 플랜
  - 휴대폰 화면에서 아래 메뉴로 모든 화면 이동
  - 앱을 고치면, 브라우저 캐시에 옛 파일이 남아 있어도 새 파일을 받아 오는지
  - 사이트 주소(https)로 열면 내 컴퓨터 서버 이야기 대신 사이트에 맞는 안내가 나오는지
  - 손상된 백업 파일은 막고 지금 기록을 그대로 두는지, 7일보다 짧은 주간 플랜이 끝나도 홈이 열리는지
  - 모든 칸에 스크립트를 심은 백업이 저장돼 있어도 어느 화면에서나, 열어 둔 다른 탭에서도 실행되지 않는지
  - 테스트 중 페이지에서 JS 오류가 하나라도 나면 실패로 처리합니다.
- push할 때마다 GitHub Actions가 백엔드 테스트, JS 문법 검사·단위 테스트, 화면 e2e를 각각 실행합니다.

## 데이터와 개인정보

- 학습 기록은 **브라우저 localStorage**에 저장됩니다. 설정에서 백업 파일(JSON)로 내보내거나 불러올 수 있습니다.
- 동기화를 켠 사람의 기록만 서버(Postgres)에 저장합니다. 브라우저가 압축하고 AES-256-GCM으로 암호화한 덩어리이고, 열쇠를 만드는 동기화 코드는 서버로 보내지 않습니다. 코드를 잃어버리면 서버의 기록은 되살릴 수 없습니다.
- 서버의 기록은 설정에서 언제든 지울 수 있습니다. 1년 넘게 쓰지 않은 기록은 자리가 모자랄 때 지웁니다.
- 서버 키는 서버의 환경 변수에만 있고 브라우저로 보내지 않습니다.
- 사용자가 넣은 키는 그 브라우저의 localStorage(학습 기록과 다른 칸)에만 저장되고, 서버는 메모리에서만 쓰며 파일이나 로그에 남기지 않습니다. 키는 그 키를 발급한 회사로만 보냅니다.
- Gemini 무료 티어에서는 입력한 내용이 Google 서비스 개선에 쓰일 수 있으니 개인정보는 입력하지 마세요.

## 사진 출처

문제 은행 Part 1의 사진(`static/img/part1`)은 [Unsplash](https://unsplash.com/license) 사진입니다: Alejandro Escamilla(5, 7, 22), Alexander Shustov(76), May Pamintuan(77), Gozha Net(85), Jennifer Trovato(91), Charlie Foster(129), Dietmar Becker(133), Florian Klauer(146), Linh Nguyen(163, 164), Danka & Peter(177), Galymzhan Abdugalimov(180), Diogo Tavares(203), Luke Chesser(42), Tony Naccarato(58), Craig Garner(201), Kristian Karlsson(319), Steven Lewis(342), Caleb George(349), José Martín(364), Rayi Christian Wicaksono(366), James Tarbotton(367), Andrew Ruiz(376), Charles Forerunner(378), Jake Hills(389), Dogancan Ozturan(395), Ariana Prestes(409), POR7O(419).

## 음성 출처

문제 은행 듣기의 음성(`static/audio`)은 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)(Apache 2.0)으로 만든 합성 음성입니다. 실제 토익 성우의 목소리가 아닙니다. 대본을 고쳤으면 `scripts/build_audio.py`를 다시 돌립니다.

## 라이선스

MIT
