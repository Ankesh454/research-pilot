from pydantic import (
    BaseModel,
    Field,
    field_validator
)

class ChatRequest(BaseModel):
    question: str = Field(...,min_length=1,max_length=2000)

    top_k: int = Field(default=5,ge=1,le=20)

    @field_validator("question")
    @classmethod
    def validate_question(cls, value):
        value = value.strip()
        if not value:
            raise ValueError(
                "Question cannot be empty"
            )
        return value

class SourceResponse(BaseModel):
    citation_id: str

    file_name: str | None = None

    page_number: int | None = None

    similarity_score: float

    content: str


class ChatResponse(BaseModel):
    question: str

    answer: str

    sources: list[SourceResponse]

    retrieved_chunks: int
