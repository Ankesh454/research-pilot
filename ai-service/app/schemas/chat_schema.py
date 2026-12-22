import re
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    field_validator
)

from app.config import config


class HistoryMessage(BaseModel):

    role: Literal["user", "assistant"]

    content: str = Field(
        ...,
        min_length=1,
        max_length=4000
    )

    @field_validator("content")
    @classmethod
    def validate_content(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("History message content cannot be empty")
        return value


class ChatRequest(BaseModel):

    question: str = Field(
        ...,
        min_length=1,
        max_length=2000
    )

    user_id: str = Field(...)

    document_ids: list[str] = Field(
        ...,
        min_length=1,
        max_length=50
    )

    top_k: int = Field(
        default=config.TOP_K,
        ge=1,
        le=20
    )

    conversation_history: list[HistoryMessage] = Field(
        default_factory=list,
        max_length=20
    )

    @field_validator("question")
    @classmethod
    def validate_question(cls, value):

        value = value.strip()

        if not value:
            raise ValueError(
                "Question cannot be empty"
            )

        return value

    @field_validator("user_id")
    @classmethod
    def validate_user_id(cls, value):

        if not re.fullmatch(
            r"[0-9a-fA-F]{24}",
            value
        ):
            raise ValueError(
                "Invalid user ID"
            )

        return value.lower()

    @field_validator("document_ids")
    @classmethod
    def validate_document_ids(cls, value):

        for document_id in value:

            if not re.fullmatch(
                r"[0-9a-fA-F]{24}",
                document_id
            ):
                raise ValueError(
                    "Invalid document ID"
                )

        return list(
            dict.fromkeys(
                document_id.lower()
                for document_id in value
            )
        )


class SourceResponse(BaseModel):

    citation_id: str

    document_id: str

    file_name: str | None = None

    page_number: int | None = None

    similarity_score: float

    content: str


class ChatResponse(BaseModel):

    question: str

    answer: str

    sources: list[SourceResponse]

    retrieved_chunks: int

    rewritten_query: str | None = None

    model: str | None = None

    finish_reason: str | None = None

    is_truncated: bool = False
