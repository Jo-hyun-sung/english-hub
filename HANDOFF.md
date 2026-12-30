# 인계 메모

새 채팅에서 "HANDOFF.md를 읽고 이어서 진행해줘"라고 하면 된다. 끝난 항목은 지우고, 모두 끝나면 이 파일도 지운다(main에는 넣지 않는다).

## 프로젝트

- English Hub: FastAPI + 바닐라 JS(빌드 없음)로 만든 영어·토익 학습 앱. 답변과 화면 글은 한국어.
- 화면: https://jo-hyun-sung.github.io/english-hub/ (GitHub Pages, 주 주소)
- AI 서버: https://english-hub-study.onrender.com (Render 무료, 예전 화면도 함께 나간다. 지우면 안 된다)
- `main`에 올리면 CI 통과 후 두 곳에 자동 배포된다. 다른 브랜치는 배포되지 않는다.
- main은 v3.12.0(`9c07f4f`)이고 두 주소에 배포됐다.

## 이 브랜치에 있는 것 (v3.13.0, 아직 main에 없음)

요청받은 일(작은 문제 3개, 다중 지문, 200문제 모의고사, 듣기 음성, 기록 동기화)과 자체 AI까지 모두 만들었다.

- **듣기 음성**: 문제 은행 647줄의 mp3(`static/audio`, 10MB). 대본을 고치면 `scripts/build_audio.py`를 다시 돌린다. 음성 인식으로 전부 대본과 대조했지만 사람이 들어 보지는 않았다. 호주·캐나다 발음은 없다.
- **기록 동기화**: Render에 `DATABASE_URL`을 넣어야 켜진다(README의 Neon 설명). 넣기 전에는 설정 화면에 "아직 준비되지 않았어요"가 나온다.
- **내 컴퓨터의 AI**: `start_my_ai.bat`, `app/providers/local.py`, `scripts/my_ai/`. 모델 파일은 만든 PC의 `~/english-hub-ai`에만 있다. llama-server는 앞 요청의 어댑터 값을 이어 써서 모든 요청에 켜고 끄는 값을 보낸다.

### 할 일

- [ ] main에 합치기 (이 파일은 빼고). 합치면 바로 배포된다.
- [ ] 배포 후 두 주소에서 확인
- [ ] 사용자: Neon DB를 만들어 Render에 `DATABASE_URL` 넣기, 음성 들어 보기

CI에서 동기화 테스트를 진짜 DB로 돌리는 `ci.yml` 변경은 토큰에 `workflow` 권한이 없어 올리지 못했다. 만든 PC의 로컬 브랜치 `ci/sync-postgres`에 있다. 그때까지 CI는 DB 테스트 몇 개를 건너뛴다.

알려진 한계: 은행의 Part 3·4가 18세트씩이라 실전 모의고사를 두 번째 볼 때부터 듣기 세트가 많이 겹친다. `test_exam_from_the_bank_without_a_key[full]`이 2026-12-30에 한 번 실패했지만 48번 다시 돌려도 나오지 않았고 원인은 모른다.

## 정하지 않았거나 미룬 일

- 예전 Render 주소에 "주소가 바뀌었어요" 안내를 넣을지 (물어봤지만 답을 받지 않음)
- 자체 AI를 더 학습시킬 때도 Gemini 같은 상용 AI의 출력으로 학습시키지 않는다. `evals/` 문제는 평가용이라 문제 은행이나 학습 자료에 넣지 않는다.

## 코드 규칙

- 화면 파일의 경로는 모두 상대 경로로 쓴다. `/`와 `/english-hub/` 두 곳에서 돌아간다(`tests/test_pages.py`가 검사).
- HTML에 넣는 값은 `esc()`나 `escQ()`를 거친다.
- 문제 은행: 정답은 맨 앞에 쓰고 낼 때 섞는다. 해설에서 보기 위치를 말하지 않는다. 새 문제는 배열 끝에만 더한다(번호가 푼 기록에 남는다).
- 테스트를 먼저 쓰고 실패를 확인한 뒤 고친다.

## 테스트 돌리기

```
uv sync --dev
uv run pytest -q
node --test tests/js/*.test.mjs
uv run pytest -m e2e      # 브라우저 테스트. CI의 e2e 작업 설정을 참고
```
