import logging
import time
import uuid

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response
)

from app.dependencies import get_rag_pipeline
from app.rag.llm import EmptyLLMResponseError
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
    response: Response,
    pipeline: RAGPipeline = Depends(
        get_rag_pipeline
    )
):
    request_id = request.headers.get("X-Request-Id") or str(uuid.uuid4())
    response.headers["X-Request-Id"] = request_id
    total_start = time.perf_counter()
    retrieval_ms = 0.0
    llm_ms = 0.0

    try:
        # Hold rag_lock only during local embedding/ChromaDB access
        ret_start = time.perf_counter()
        with request.app.state.rag_lock:
            retrieved_docs = pipeline.retrieve_context(
                query=payload.question,
                user_id=payload.user_id,
                document_ids=payload.document_ids,
                top_k=payload.top_k
            )
        retrieval_ms = (time.perf_counter() - ret_start) * 1000

        result, llm_meta = pipeline.generate_from_context(
            query=payload.question,
            retrieved_docs=retrieved_docs,
            request_id=request_id
        )
        llm_ms = llm_meta.get("llm_ms", 0.0)
        total_ms = (time.perf_counter() - total_start) * 1000

        logger.info(
            "Chat completed (req=%s, user=%s, docs=%d, top_k=%d, chunks=%d, answer_len=%d, "
            "model=%s, finish_reason=%s, in_tok=%s, out_tok=%s, reasoning_tok=%s, retries=%s, "
            "retrieval_ms=%.0f, llm_ms=%.0f, total_ms=%.0f)",
            request_id,
            payload.user_id,
            len(payload.document_ids),
            payload.top_k,
            result["retrieved_chunks"],
            len(result["answer"]),
            llm_meta.get("model"),
            llm_meta.get("finish_reason"),
            llm_meta.get("input_tokens"),
            llm_meta.get("output_tokens"),
            llm_meta.get("reasoning_tokens"),
            llm_meta.get("retries", 0),
            retrieval_ms,
            llm_ms,
            total_ms
        )

        return result

    except EmptyLLMResponseError as error:
        total_ms = (time.perf_counter() - total_start) * 1000
        logger.warning(
            "Chat empty LLM response (req=%s, model=%s, finish_reason=%s, retrieval_ms=%.0f, total_ms=%.0f)",
            request_id,
            error.model,
            error.finish_reason,
            retrieval_ms,
            total_ms
        )
        raise HTTPException(
            status_code=502,
            detail="LLM returned an empty response. Please try again."
        ) from error

    except Exception as error:
        total_ms = (time.perf_counter() - total_start) * 1000
        status_code = getattr(error, "status_code", None)

        if status_code == 429:
            logger.warning(
                "Chat rate-limited (req=%s, retrieval_ms=%.0f, total_ms=%.0f)",
                request_id,
                retrieval_ms,
                total_ms
            )
            raise HTTPException(
                status_code=503,
                detail="LLM provider is temporarily rate-limited. Try again later."
            ) from error

        if "timeout" in type(error).__name__.lower() or "timed out" in str(error).lower():
            logger.warning(
                "Chat LLM timeout (req=%s, error=%s, retrieval_ms=%.0f, total_ms=%.0f)",
                request_id,
                type(error).__name__,
                retrieval_ms,
                total_ms
            )
            raise HTTPException(
                status_code=504,
                detail="LLM provider timed out. Please try again."
            ) from error

        logger.exception(
            "Chat failed (req=%s, error=%s, status=%s, retrieval_ms=%.0f, total_ms=%.0f)",
            request_id,
            type(error).__name__,
            status_code,
            retrieval_ms,
            total_ms
        )

        raise HTTPException(
            status_code=502,
            detail="AI service failed to generate an answer."
        ) from error
