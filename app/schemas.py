"""요청·응답 스키마. 응답 스키마는 Gemini structured output의 형식 정의로도 쓰인다."""

from typing import Literal

from pydantic import BaseModel, Field

Level = Literal["basic", "intermediate", "advanced"]


# --- 회화 -------------------------------------------------------------------
class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=2000)


class ChatRequest(BaseModel):
    scenario: str = Field(max_length=300)
    level: str = "intermediate"
    messages: list[ChatMessage] = Field(max_length=60)
    target_words: list[str] = []


class CorrectRequest(BaseModel):
    sentence: str = Field(min_length=1, max_length=1000)
    context: str = ""


class Correction(BaseModel):
    is_natural: bool
    corrected: str
    explanation_ko: str
    alternatives: list[str]


class ChatReviewRequest(BaseModel):
    scenario: str = Field(max_length=300)
    level: str = "intermediate"
    messages: list[ChatMessage] = Field(min_length=2, max_length=60)
    target_words: list[str] = []


class ChatFix(BaseModel):
    original: str
    better: str
    point_ko: str


class ChatReview(BaseModel):
    score: int = Field(ge=0, le=100)
    summary_ko: str
    strengths_ko: list[str]
    fixes: list[ChatFix]
    next_expressions: list[str]
    words_used: list[str]


# --- 해석 -------------------------------------------------------------------
class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class Chunk(BaseModel):
    text: str
    role: Literal["subject", "verb", "object", "complement", "modifier", "connector"]
    meaning_ko: str


class GrammarPoint(BaseModel):
    point: str
    explanation_ko: str


class KeyWord(BaseModel):
    word: str
    meaning_ko: str


class Analysis(BaseModel):
    chunks: list[Chunk]
    direct_reading: str
    natural_translation: str
    grammar_points: list[GrammarPoint]
    key_words: list[KeyWord]


class PassageRequest(BaseModel):
    words: list[str] = []
    level: Level = "intermediate"
    kind: Literal["email", "notice", "article", "story"] = "article"


class Passage(BaseModel):
    title: str
    passage: str


class GradeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)
    user_translation: str = Field(min_length=1, max_length=2000)


class Grade(BaseModel):
    score: int
    feedback_ko: str
    mistakes: list[str]
    model_translation: str


# --- 토익 RC ----------------------------------------------------------------
class ToeicRequest(BaseModel):
    part: Literal["5", "6", "7"]
    count: int = 5
    focus: str = Field("", max_length=100)
    level: Level = "intermediate"
    verify: bool = True


class ToeicQuestion(BaseModel):
    question: str
    choices: list[str]
    answer_index: int
    category: str
    explanation_ko: str


class ToeicSet(BaseModel):
    passage: str
    questions: list[ToeicQuestion]
    verified: bool = False


class Solved(BaseModel):
    answers: list[int]


# --- 토익 LC ----------------------------------------------------------------
class Part2Request(BaseModel):
    count: int = 5
    level: Level = "intermediate"
    verify: bool = True


class Part2Item(BaseModel):
    question: str
    question_ko: str
    choices: list[str]
    choices_ko: list[str]
    answer_index: int
    category: str
    explanation_ko: str


class Part2Set(BaseModel):
    items: list[Part2Item]
    verified: bool = False


class TalkRequest(BaseModel):
    part: Literal["3", "4"]
    sets: int = 1
    level: Level = "intermediate"
    verify: bool = True


class TalkLine(BaseModel):
    speaker: Literal["M", "W", "M2", "W2"]
    text: str


class TalkSet(BaseModel):
    setting_ko: str
    lines: list[TalkLine]
    script_ko: str
    questions: list[ToeicQuestion]


class TalkResponse(BaseModel):
    sets: list[TalkSet]
    verified: bool = False


class DictationRequest(BaseModel):
    count: int = 5
    level: Level = "intermediate"
    words: list[str] = []


class DictationItem(BaseModel):
    en: str
    ko: str


class DictationSet(BaseModel):
    sentences: list[DictationItem]


# --- 단어 -------------------------------------------------------------------
class WordRequest(BaseModel):
    word: str = Field(min_length=1, max_length=80)
    context: str = Field("", max_length=600)


class WordInfo(BaseModel):
    word: str
    part_of_speech: str
    meaning_ko: str
    example_en: str
    example_ko: str


class DailyRequest(BaseModel):
    count: int = 10
    level: Level = "intermediate"
    topic: Literal["toeic", "conversation", "business"] = "toeic"
    exclude: list[str] = []


class DailySet(BaseModel):
    words: list[WordInfo]
