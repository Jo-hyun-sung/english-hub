"""요청·응답 스키마. 응답 스키마는 AI structured output의 형식 정의로도 쓰인다."""

import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator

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
    grammar: str = Field("", max_length=200)  # 문법 레슨에서 온 경우: 지문에 꼭 들어갈 문법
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
    key_word: str = ""      # 틀리면 단어장에 넣을 핵심 어휘
    key_word_ko: str = ""

    @field_validator("question")
    @classmethod
    def _blank(cls, v: str) -> str:
        """빈칸을 ____로 쓰는 AI가 있다. 화면과 채점은 -------를 쓴다"""
        return re.sub(r"_{3,}", "-------", v)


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
    key_word: str = ""
    key_word_ko: str = ""


class Part1Request(BaseModel):
    image: str = Field(min_length=100, max_length=3_000_000)  # base64 (data URL 머리말 없이)
    mime: Literal["image/jpeg", "image/png", "image/webp"] = "image/jpeg"
    level: Level = "intermediate"
    verify: bool = True


class Part1Item(BaseModel):
    scene_ko: str
    choices: list[str]
    choices_ko: list[str]
    answer_index: int
    category: str
    explanation_ko: str
    key_word: str = ""
    key_word_ko: str = ""
    verified: bool = False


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


# --- 주간 플랜 ----------------------------------------------------------------
class WeakCategory(BaseModel):
    name: str = Field(max_length=40)
    accuracy: int = Field(ge=0, le=100)
    total: int = Field(ge=0)


class PlanRequest(BaseModel):
    level: Level = "intermediate"
    goal_score: int | None = Field(None, ge=10, le=990)
    current_score: int | None = Field(None, ge=10, le=990)
    days_left: int | None = None
    minutes_last_week: int = Field(0, ge=0)
    study_days_last_week: int = Field(0, ge=0, le=7)
    rc_accuracy: int | None = Field(None, ge=0, le=100)
    lc_accuracy: int | None = Field(None, ge=0, le=100)
    weak: list[WeakCategory] = Field([], max_length=8)
    words_total: int = 0
    words_due: int = 0
    speaking_lines_last_week: int = 0
    writings_last_week: int = 0
    pron_weak: list[str] = Field([], max_length=10)
    grammar_done: int = Field(0, ge=0)
    grammar_total: int = Field(0, ge=0)
    grammar_next: str = Field("", max_length=80)


PlanKind = Literal["words", "review", "grammar", "rc", "lc", "dictation", "speaking", "reading", "writing", "pronunciation"]


class PlanTask(BaseModel):
    kind: PlanKind
    part: str = ""      # rc: 5/6/7, lc: 1/2/3/4
    count: int = 0
    focus: str = ""     # 집중 유형 (예: 시제)
    label_ko: str


class PlanDay(BaseModel):
    day_ko: str
    tasks: list[PlanTask]


class PlanFocus(BaseModel):
    title_ko: str
    why_ko: str


class WeeklyPlan(BaseModel):
    headline_ko: str
    focus: list[PlanFocus]
    days: list[PlanDay]


# --- 영작 -------------------------------------------------------------------
WritingType = Literal["email", "opinion", "describe", "free"]


class WritingTaskRequest(BaseModel):
    type: WritingType = "email"
    level: Level = "intermediate"
    words: list[str] = Field([], max_length=10)
    grammar: str = Field("", max_length=200)


class WritingTask(BaseModel):
    title_ko: str
    prompt_en: str
    prompt_ko: str
    tips_ko: list[str]
    min_words: int
    max_words: int


class WritingReviewRequest(BaseModel):
    type: WritingType = "free"
    task: str = Field("", max_length=2000)
    text: str = Field(min_length=1, max_length=4000)
    level: Level = "intermediate"


class WritingIssue(BaseModel):
    original: str
    better: str
    type_ko: str
    explanation_ko: str


class WordUpgrade(BaseModel):
    basic: str
    better: str
    note_ko: str


class WritingReview(BaseModel):
    score: int = Field(ge=0, le=100)
    level_ko: str
    summary_ko: str
    corrected: str
    issues: list[WritingIssue]
    upgrades: list[WordUpgrade]
    structure_ko: str
    model_answer: str


# --- 문법 레슨: 직접 쓴 문장 확인 --------------------------------------------
class GrammarCheckItem(BaseModel):
    ko: str = Field(min_length=1, max_length=200)
    answer: str = Field(min_length=1, max_length=300)
    model: str = Field("", max_length=300)


class GrammarCheckRequest(BaseModel):
    lesson: str = Field(min_length=1, max_length=80)
    point: str = Field("", max_length=400)
    items: list[GrammarCheckItem] = Field(min_length=1, max_length=5)


class GrammarCheckResult(BaseModel):
    ok: bool
    corrected: str
    explanation_ko: str


class GrammarCheck(BaseModel):
    results: list[GrammarCheckResult]
    summary_ko: str


# --- 틀린 문제 질문하기 ---------------------------------------------------------
class AskTurn(BaseModel):
    role: Literal["user", "tutor"]
    text: str = Field(max_length=1500)


class QuestionAskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1500)
    choices: list[str] = Field(min_length=2, max_length=5)
    answer_index: int = Field(ge=0, le=4)
    picked: int = Field(-1, ge=-1, le=4)
    category: str = Field("", max_length=60)
    explanation_ko: str = Field("", max_length=1500)
    context: str = Field("", max_length=4000)  # 지문 · 듣기 대본
    history: list[AskTurn] = Field(default_factory=list, max_length=10)
    message: str = Field(min_length=1, max_length=400)


class QuestionAnswer(BaseModel):
    reply_ko: str


# --- 내 글 가져오기: 글에서 외울 단어 고르기 --------------------------------------
class TextWordsRequest(BaseModel):
    text: str = Field(min_length=20, max_length=8000)
    level: Level = "intermediate"
    count: int = Field(10, ge=3, le=15)
    exclude: list[str] = Field(default_factory=list, max_length=400)
