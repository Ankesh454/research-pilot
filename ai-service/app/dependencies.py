from fastapi import Request

from app.rag.pipeline import RAGPipeline
import secrets

from fastapi import Header, HTTPException
from app.config import config

def get_rag_pipeline(
    request: Request
) -> RAGPipeline:

    return request.app.state.rag_pipeline


def verify_internal_api_key(
    x_internal_api_key: str = Header(default="")
):

    if not secrets.compare_digest(
        x_internal_api_key.encode("utf-8"),
        config.AI_SERVICE_API_KEY.encode("utf-8")
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized AI service request"
        )
