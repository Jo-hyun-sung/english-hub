"""내 API 키로 쓸 수 있는 Gemini 모델 목록을 보여 준다.

실행: uv run python scripts/check_models.py
"""

from google import genai

client = genai.Client()
for m in client.models.list():
    if "generateContent" in (m.supported_actions or []):
        print(m.name.removeprefix("models/"))
