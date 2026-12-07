
import os
import json
import httpx

from pathlib import Path
from typing import Literal, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, ValidationError


# --------------------------------------------------
# Configuration
# --------------------------------------------------

load_dotenv(Path(__file__).resolve().parent / ".env")

app = FastAPI(title="DeutschKLUB AI Tutor")

ACCOUNT_ID = os.getenv("CLOUDFLARE_ACCOUNT_ID")
API_TOKEN = os.getenv("CLOUDFLARE_API_TOKEN")

MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct"

LEVELS = Literal["A1", "A2", "B1", "B2", "C1"]


# --------------------------------------------------
# Request Models
# --------------------------------------------------

class SentenceRequest(BaseModel):
    sentence: str = Field(min_length=1)
    level: LEVELS = "A1"


class GrammarQuestionRequest(BaseModel):
    question: str = Field(min_length=1)
    level: LEVELS = "A1"


class ExerciseRequest(BaseModel):
    topic: str = Field(min_length=1)
    level: LEVELS = "A1"


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1)
    level: LEVELS = "A1"


class WordComparisonRequest(BaseModel):
    word1: str = Field(min_length=1)
    word2: str = Field(min_length=1)
    level: LEVELS = "A1"


class LevelAssessmentRequest(BaseModel):
    text: str = Field(min_length=1)


# --------------------------------------------------
# Response Models
# --------------------------------------------------

MistakeType = Literal[
    "grammar",
    "spelling",
    "capitalization",
    "word_order",
    "vocabulary",
    "verb_tense",
    "articles",
    "prepositions"
]


class Mistake(BaseModel):
    type: MistakeType
    original: str
    correction: str
    explanation: str


class Example(BaseModel):
    german: str
    persian: str


class SentenceResponse(BaseModel):
    corrected_sentence: str
    level: LEVELS
    is_correct: bool
    mistakes: list[Mistake]
    explanation: str
    example: Example


class GrammarQuestionResponse(BaseModel):
    answer: str
    level: LEVELS
    key_points: list[str]
    examples: list[Example]


class ExerciseResponse(BaseModel):
    topic: str
    level: LEVELS
    question: str
    instruction: str
    expected_answer: str
    explanation: str


class ChatResponse(BaseModel):
    answer: str
    level: LEVELS
    corrected_sentence: Optional[str] = None
    explanation: Optional[str] = None


class WordComparisonResponse(BaseModel):
    word1: str
    word2: str
    level: LEVELS
    explanation: str
    differences: list[str]
    examples: list[Example]


class LevelAssessmentResponse(BaseModel):
    estimated_level: LEVELS
    explanation: str
    strengths: list[str]
    improvement_areas: list[str]
    next_step: str


# --------------------------------------------------
# Shared Cloudflare AI Function
# --------------------------------------------------

async def call_ai(system_prompt: str, user_message: str) -> dict:

    if not ACCOUNT_ID or not API_TOKEN:
        raise HTTPException(
            status_code=500,
            detail="Cloudflare credentials are missing."
        )

    url = (
        f"https://api.cloudflare.com/client/v4/accounts/"
        f"{ACCOUNT_ID}/ai/run/{MODEL}"
    )

    headers = {
        "Authorization": f"Bearer {API_TOKEN}",
        "Content-Type": "application/json"
    }

    payload = {
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": user_message
            }
        ]
    }

    answer = None

    try:
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(
                url,
                headers=headers,
                json=payload
            )

        response.raise_for_status()

        result = response.json()

        answer = result["result"]["choices"][0]["message"]["content"]
        answer = answer.strip()

        start = answer.find("{")

        if start == -1:
            raise ValueError("No JSON object found in AI response.")

        decoder = json.JSONDecoder()

        parsed_answer, end_index = decoder.raw_decode(
            answer[start:]
        )

        if not isinstance(parsed_answer, dict):
            raise ValueError("AI response must be a JSON object.")

        return parsed_answer

    except httpx.HTTPStatusError as error:
        raise HTTPException(
            status_code=502,
            detail={
                "message": "Cloudflare API returned an error.",
                "status_code": error.response.status_code,
                "cloudflare_response": error.response.text
            }
        )

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Connection error: {str(error)}"
        )

    except (KeyError, IndexError, TypeError) as error:
        raise HTTPException(
            status_code=502,
            detail={
                "message": "Invalid response received from Cloudflare AI.",
                "error": str(error),
                "ai_response": answer
            }
        )

    except (json.JSONDecodeError, ValueError) as error:
        raise HTTPException(
            status_code=502,
            detail={
                "message": "AI returned invalid JSON.",
                "error": str(error),
                "ai_response": answer
            }
        )


def validate_ai_response(response_model, result: dict):
    try:
        return response_model.model_validate(result)

    except ValidationError as error:
        raise HTTPException(
            status_code=502,
            detail={
                "message": "AI response does not match the required schema.",
                "error": error.errors(),
                "ai_response": result
            }
        )


# --------------------------------------------------
# Home
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to DeutschKLUB AI Tutor!"
    }


# --------------------------------------------------
# Health Check
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "OK",
        "message": "DeutschKLUB AI Tutor is running!"
    }


# --------------------------------------------------
# 1. German Sentence Correction
# --------------------------------------------------

@app.post(
    "/check-sentence",
    response_model=SentenceResponse
)
async def check_sentence(data: SentenceRequest):

    if not data.sentence.strip():
        raise HTTPException(
            status_code=400,
            detail="Sentence cannot be empty."
        )

    system_prompt = (
        "You are a professional German language teacher. "
        f"The student's German level is {data.level}. "
        "Analyze and correct the German sentence carefully. "
        "Check grammar, spelling, capitalization, word order, "
        "verb tense, articles, vocabulary and prepositions. "
        "For everyday spoken German, prefer Perfekt for completed past actions. "
        "If correct, keep the sentence unchanged and set is_correct to true. "
        "If incorrect, set is_correct to false. "
        "Classify mistakes ONLY as: grammar, spelling, capitalization, "
        "word_order, vocabulary, verb_tense, articles, prepositions. "
        "Use grammar for other grammatical errors. "
        "Return ONLY one valid JSON object, without Markdown. "
        "Use exactly this structure: "
        '{"corrected_sentence":"German sentence",'
        '"level":"A1","is_correct":false,'
        '"mistakes":[{"type":"grammar","original":"wrong text",'
        '"correction":"correct text","explanation":"توضیح فارسی"}],'
        '"explanation":"توضیح کلی فارسی",'
        '"example":{"german":"German example","persian":"ترجمه فارسی"}} '
        "If there are no mistakes, return an empty mistakes array. "
        "All explanations must be in Persian. "
        "The level field must match the requested level. "
        "The example must match the student's level. "
        "Always use a period at the end of complete German sentences."
    )

    result = await call_ai(system_prompt, data.sentence)

    return validate_ai_response(SentenceResponse, result)


# --------------------------------------------------
# 2. Grammar Question Answering
# --------------------------------------------------

@app.post(
    "/ask-grammar",
    response_model=GrammarQuestionResponse
)
async def ask_grammar(data: GrammarQuestionRequest):

    if not data.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    system_prompt = (
        "You are an expert German grammar teacher. "
        f"The student's level is {data.level}. "
        "Answer the grammar question clearly in Persian. "
        "Use simple explanations appropriate for the student's level. "
        "Include important grammar rules and German examples "
        "with Persian translations. "
        "Return ONLY valid JSON, without Markdown, using this structure: "
        '{"answer":"توضیح کامل فارسی",'
        '"level":"A1",'
        '"key_points":["نکته اول","نکته دوم"],'
        '"examples":[{"german":"German example",'
        '"persian":"ترجمه فارسی"}]} '
        "The level must match the requested level."
    )

    result = await call_ai(system_prompt, data.question)

    return validate_ai_response(GrammarQuestionResponse, result)


# --------------------------------------------------
# 3. Exercise Generation
# --------------------------------------------------

@app.post(
    "/generate-exercise",
    response_model=ExerciseResponse
)
async def generate_exercise(data: ExerciseRequest):

    if not data.topic.strip():
        raise HTTPException(
            status_code=400,
            detail="Topic cannot be empty."
        )

    system_prompt = (
        "You are a professional German language teacher. "
        f"Create one German learning exercise for level {data.level}. "
        "The exercise must match the requested topic and level. "
        "Write the question and instruction in German. "
        "Provide the correct expected answer and explain it in Persian. "
        "Return ONLY valid JSON, without Markdown, using this structure: "
        '{"topic":"topic","level":"A1",'
        '"question":"German exercise question",'
        '"instruction":"German instruction",'
        '"expected_answer":"Correct answer",'
        '"explanation":"توضیح فارسی پاسخ"} '
        "The level must match the requested level."
    )

    result = await call_ai(system_prompt, data.topic)

    return validate_ai_response(ExerciseResponse, result)


# --------------------------------------------------
# 4. German Conversation
# --------------------------------------------------

@app.post(
    "/chat",
    response_model=ChatResponse
)
async def chat(data: ChatRequest):

    if not data.messages:
        raise HTTPException(
            status_code=400,
            detail="Conversation cannot be empty."
        )

    if not any(message.role == "user" for message in data.messages):
        raise HTTPException(
            status_code=400,
            detail="At least one user message is required."
        )

    system_prompt = (
        "You are a friendly and patient German conversation tutor. "
        f"The student's German level is {data.level}. "
        "Continue the conversation naturally. "
        "Use German appropriate for the student's level. "
        "If the student makes a German mistake, gently correct it "
        "and explain the correction in Persian. "
        "If the student asks a question in Persian, answer helpfully. "
        "Encourage the student to continue speaking German. "
        "Return ONLY valid JSON, without Markdown, using this structure: "
        '{"answer":"Your response",'
        '"level":"A1",'
        '"corrected_sentence":null,'
        '"explanation":null} '
        "If a correction is needed, include corrected_sentence "
        "and a Persian explanation. Otherwise use null. "
        "The level must match the requested level."
    )

    conversation = [
        message.model_dump()
        for message in data.messages
    ]

    result = await call_ai(
        system_prompt,
        json.dumps(conversation, ensure_ascii=False)
    )

    return validate_ai_response(ChatResponse, result)


# --------------------------------------------------
# 5. Word Comparison
# --------------------------------------------------

@app.post(
    "/compare-words",
    response_model=WordComparisonResponse
)
async def compare_words(data: WordComparisonRequest):

    if not data.word1.strip() or not data.word2.strip():
        raise HTTPException(
            status_code=400,
            detail="Both words are required."
        )

    system_prompt = (
        "You are a professional German vocabulary teacher. "
        f"The student's level is {data.level}. "
        "Compare the meanings and usage of the two German words. "
        "Explain their differences in Persian. "
        "Give practical German examples with Persian translations. "

        "Before returning the JSON, carefully check every German example. "
        "Verify verb conjugation, subject-verb agreement, articles, cases, "
        "word order, and prepositions. "
        "For example, 'Ich lernen Deutsch' is incorrect. "
        "The correct sentence is 'Ich lerne Deutsch.' "
        "Every example must be grammatically correct and natural. "
        "Every example must include its Persian translation in the "
        "'persian' field. Never leave this field empty."

        "Before returning the JSON, carefully check every German example. "
        "Verify verb conjugation, subject-verb agreement, articles, cases, "
        "word order, and prepositions. "
        "For example, 'Ich lernen Deutsch' is incorrect. "
        "The correct sentence is 'Ich lerne Deutsch.' "
        "Every example must be grammatically correct and natural. "
        "Every example must include its Persian translation in the "
        "'persian' field. Never leave this field empty."

        "Before returning the JSON, carefully check every German example. "
        "Verify verb conjugation, subject-verb agreement, articles, cases, "
        "word order, and prepositions. "
        "For example, 'Ich lernen Deutsch' is incorrect. "
        "The correct sentence is 'Ich lerne Deutsch.' "
        "Every example must be grammatically correct and natural. "
        "Every example must include its Persian translation in the "
        "'persian' field. Never leave this field empty."

        "Return ONLY valid JSON, without Markdown, using this structure: "
        '{"word1":"first word","word2":"second word",'
        '"level":"A1",'
        '"explanation":"توضیح فارسی",'
        '"differences":["تفاوت اول","تفاوت دوم"],'
        '"examples":[{"german":"German example",'
        '"persian":"ترجمه فارسی"}]} '
        "The level must match the requested level."
    )

    user_message = (
        f"Word 1: {data.word1}\n"
        f"Word 2: {data.word2}"
    )

    result = await call_ai(system_prompt, user_message)

    return validate_ai_response(WordComparisonResponse, result)


# --------------------------------------------------
# 6. Approximate German Level Assessment
# --------------------------------------------------

@app.post(
    "/assess-level",
    response_model=LevelAssessmentResponse
)
async def assess_level(data: LevelAssessmentRequest):

    if not data.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Text cannot be empty."
        )

    system_prompt = (
        "You are an experienced German language examiner. "
        "Analyze the student's German writing and estimate their "
        "approximate CEFR level: A1, A2, B1, B2 or C1. "
        "Evaluate grammar, vocabulary, sentence structure and complexity. "
        "Do not claim this is an official examination result. "
        "Explain the assessment in Persian. "
        "List the student's strengths and areas for improvement. "
        "Give one practical next step. "
        "Return ONLY valid JSON, without Markdown, using this structure: "
        '{"estimated_level":"A1",'
        '"explanation":"توضیح فارسی درباره سطح زبان",'
        '"strengths":["نقطه قوت اول"],'
        '"improvement_areas":["زمینه قابل بهبود"],'
        '"next_step":"پیشنهاد برای ادامه یادگیری"} '
        "Use only these exact levels: A1, A2, B1, B2, C1."
    )

    result = await call_ai(system_prompt, data.text)

    return validate_ai_response(LevelAssessmentResponse, result)
