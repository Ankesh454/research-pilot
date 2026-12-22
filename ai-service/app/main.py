import logging
import resource
import time
from contextlib import asynccontextmanager
from threading import Lock

from fastapi import Depends, FastAPI

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

logger = logging.getLogger(__name__)

from app.config import config
from app.dependencies import verify_internal_api_key
from app.rag.pipeline import RAGPipeline
from app.routes import chat, documents, health


def _get_rss_mb() -> float:
    """Return peak RSS in MB (Linux reports KB, macOS reports bytes)."""
    rss = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    import sys
    return rss / (1024 * 1024) if sys.platform == "darwin" else rss / 1024


@asynccontextmanager
async def lifespan(app: FastAPI):
    start = time.perf_counter()
    logger.info(
        "Starting %s AI Service (mode=%s, embedding=%s, qdrant_collection=%s, rss_mb=%.1f)",
        config.APP_NAME,
        config.RETRIEVAL_MODE,
        config.QDRANT_EMBEDDING_MODEL,
        config.QDRANT_COLLECTION,
        _get_rss_mb(),
    )

    try:
        app.state.rag_pipeline = RAGPipeline()
        app.state.rag_lock = Lock()
    except Exception as error:
        logger.exception(
            "Startup failed during RAG pipeline initialization (error=%s, elapsed_ms=%.0f)",
            type(error).__name__,
            (time.perf_counter() - start) * 1000,
        )
        raise

    logger.info(
        "RAG Pipeline initialized successfully (elapsed_ms=%.0f, rss_mb=%.1f)",
        (time.perf_counter() - start) * 1000,
        _get_rss_mb(),
    )

    yield

    logger.info("Shutting down %s AI Service...", config.APP_NAME)
    if hasattr(app.state, "rag_pipeline"):
        del app.state.rag_pipeline


app = FastAPI(
    title=config.APP_NAME,
    version=config.APP_VERSION,
    lifespan=lifespan
)

app.include_router(health.router)

app.include_router(
    documents.router,
    dependencies=[Depends(verify_internal_api_key)]
)

app.include_router(
    chat.router,
    dependencies=[Depends(verify_internal_api_key)]
)


@app.get("/")
def root():
    return {
        "message": f"Welcome to {config.APP_NAME}",
        "status": "running"
    }
