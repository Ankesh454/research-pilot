import logging

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request
)

from app.dependencies import get_rag_pipeline

from app.rag.pipeline import RAGPipeline

from app.schemas.chat_schema import (
    ChatRequest,
    ChatResponse
)


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/api",
    tags=["Chat"]
)


@router.post(
    "/chat",
    response_model=ChatResponse
)
def chat(
    payload: ChatRequest,
    request: Request,
    pipeline: RAGPipeline = Depends(
        get_rag_pipeline
    )
):

    try:

        with request.app.state.rag_lock:

            result = pipeline.ask(
                query=payload.question,
                user_id=payload.user_id,
                document_ids=payload.document_ids,
                top_k=payload.top_k
            )

        return result

    except Exception as error:

        status_code = getattr(
            error,
            "status_code",
            None
        )

        if status_code == 429:

            raise HTTPException(
                status_code=503,
                detail=(
                    "LLM provider is temporarily "
                    "rate-limited. Try again later."
                )
            ) from error

        logger.error(
            "Chat failed: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate answer"
        ) from error
