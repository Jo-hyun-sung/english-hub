"""e2e 테스트용 가짜 AI. 실제 Gemini 대신 스키마 이름별로 정해 둔 응답을 돌려준다.

CI에는 API 키가 없고, 있어도 테스트마다 사용량을 쓰거나 응답이 달라지면 안 되므로 항상 같은 답을 준다.
"""

from copy import deepcopy

PART5 = [
    {"question": "All reports must be submitted ------- Friday afternoon.", "choices": ["by", "until", "during", "between"],
     "answer_index": 0, "category": "전치사", "explanation_ko": "마감 시점 앞에는 by를 써요.", "key_word": "submit", "key_word_ko": "제출하다"},
    {"question": "The new strategy was ------- received by the board.", "choices": ["warm", "warmly", "warmth", "warmer"],
     "answer_index": 1, "category": "품사", "explanation_ko": "동사 received를 꾸미므로 부사 warmly가 와요.", "key_word": "strategy", "key_word_ko": "전략"},
    {"question": "Ms. Park ------- the training session next Monday.", "choices": ["lead", "leading", "will lead", "to lead"],
     "answer_index": 2, "category": "동사 시제", "explanation_ko": "next Monday는 미래라서 will lead가 맞아요.", "key_word": "session", "key_word_ko": "시간, 회의"},
]

PART2 = [
    {"question": q, "question_ko": "질문", "choices": ["At nine.", "In the lobby.", "Ms. Lee did."], "choices_ko": ["9시에요.", "로비에서요.", "이 씨가요."],
     "answer_index": a, "category": "의문사 의문문", "explanation_ko": "의문사를 들어요.", "key_word": "", "key_word_ko": ""}
    for a, q in enumerate(["When does it start?", "Where is the meeting?", "Who wrote the report?"])
]
TALK_QS = [{**q, "category": "세부 사항", "key_word": "", "key_word_ko": ""} for q in PART5]

REPLIES = {
    "Part2Set": {"items": PART2},
    "TalkResponse": {"sets": [{"setting_ko": "사무실", "script_ko": "대화", "questions": TALK_QS,
                               "lines": [{"speaker": "M", "text": "Is the report ready?"}, {"speaker": "W", "text": "Almost."}]}]},
    "ToeicSet": {"passage": "", "questions": PART5},
    "Solved": {"answers": [q["answer_index"] for q in PART5]},
    "QuestionAnswer": {"reply_ko": "빈칸 뒤 Friday afternoon은 마감 시점이라 '~까지'를 뜻하는 by가 와요. until은 계속되는 상태에 써요."},
    "WordInfo": {"word": "forecast", "part_of_speech": "noun", "meaning_ko": "예측, 예상",
                 "example_en": "Compare the figures with your forecast.", "example_ko": "수치를 예측과 비교하세요."},
    "Analysis": {
        "chunks": [{"text": "A simple monthly review", "role": "subject", "meaning_ko": "간단한 월간 검토는"},
                   {"text": "can prevent", "role": "verb", "meaning_ko": "막을 수 있다"},
                   {"text": "most of these problems", "role": "object", "meaning_ko": "이런 문제 대부분을"}],
        "direct_reading": "간단한 월간 검토는 / 막을 수 있다 / 이런 문제 대부분을",
        "natural_translation": "간단한 월간 검토로 이런 문제 대부분을 막을 수 있습니다.",
        "grammar_points": [{"point": "조동사 can", "explanation_ko": "can + 동사원형으로 '~할 수 있다'를 나타내요."}],
        "key_words": [{"word": "prevent", "meaning_ko": "막다"}]},
    "DailySet": {"words": [
        {"word": w, "part_of_speech": pos, "meaning_ko": ko, "example_en": ex, "example_ko": "예문 해석"}
        for w, pos, ko, ex in [
            ("forecast", "noun", "예측", "Compare the actual figures with your forecast."),
            ("expense", "noun", "비용", "List every regular expense."),
            ("supplier", "noun", "공급업체", "Ask your suppliers for a discount."),
            ("reserve", "noun", "예비금", "Set aside a small reserve."),
            ("invoice", "noun", "송장", "This word is not in the text."),  # 글에 없으므로 서버가 버려야 한다
        ]]},
}


class FakeAI:
    def __init__(self):
        self.calls: list[str] = []

    async def ask_json(self, system, prompt, schema, thinking="MINIMAL", images=()):
        self.calls.append(schema.__name__)
        if schema.__name__ not in REPLIES:
            raise AssertionError(f"e2e 가짜 AI에 {schema.__name__} 응답이 없어요")
        return schema.model_validate(deepcopy(REPLIES[schema.__name__]))

    async def stream_text(self, system, contents):
        self.calls.append("stream")
        for part in ["Hi! ", "What would you ", "like to order?"]:
            yield part
