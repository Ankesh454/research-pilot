import os
from pathlib import Path
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / ".env")


class Config:

    APP_NAME = os.getenv("APP_NAME", "ResearchAI")

    APP_VERSION = os.getenv("APP_VERSION", "1.0.0")

    OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

    LLM_MODEL = os.getenv(
        "LLM_MODEL",
        "openrouter/free"
    )

    LLM_MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "3584"))

    QUERY_REWRITE_MAX_TOKENS = int(os.getenv("QUERY_REWRITE_MAX_TOKENS", "640"))

    LLM_TIMEOUT_SECONDS = int(os.getenv("LLM_TIMEOUT_SECONDS", "45"))

    LLM_OVERALL_DEADLINE_SECONDS = int(os.getenv("LLM_OVERALL_DEADLINE_SECONDS", "75"))

    CHAT_HISTORY_LIMIT = int(os.getenv("CHAT_HISTORY_LIMIT", "8"))

    CHAT_HISTORY_MAX_CHARS = int(os.getenv("CHAT_HISTORY_MAX_CHARS", "6000"))

    # Qdrant Cloud Inference model (free tier, 384 dims, COSINE)
    QDRANT_EMBEDDING_MODEL = os.getenv(
        "QDRANT_EMBEDDING_MODEL",
        "sentence-transformers/all-minilm-l6-v2"
    ).strip()

    EMBEDDING_DIMENSION = int(os.getenv("EMBEDDING_DIMENSION", "384"))

    EMBEDDING_MODEL = os.getenv(
        "EMBEDDING_MODEL",
        QDRANT_EMBEDDING_MODEL
    )

    CHUNK_SIZE = int(os.getenv("CHUNK_SIZE", "500"))

    CHUNK_OVERLAP = int(os.getenv("CHUNK_OVERLAP", "50"))

    TOP_K = int(os.getenv("TOP_K", "8"))

    DATA_DIR = BASE_DIR / "Data"

    PDF_DIR = DATA_DIR / "pdfs"

    # Qdrant Cloud configuration
    QDRANT_URL = os.getenv("QDRANT_URL", "").strip()

    QDRANT_API_KEY = os.getenv("QDRANT_API_KEY", "").strip()

    QDRANT_COLLECTION = (
        os.getenv("QDRANT_COLLECTION")
        or os.getenv("COLLECTION_NAME")
        or "research_documents"
    ).strip()

    QDRANT_TIMEOUT_SECONDS = int(os.getenv("QDRANT_TIMEOUT_SECONDS", "30"))

    # Backward-compatible alias used in logs/stats responses
    COLLECTION_NAME = QDRANT_COLLECTION

    SCORE_THRESHOLD = float(
        os.getenv("SCORE_THRESHOLD", "0.25")
    )

    MAX_FILE_SIZE = 20 * 1024 * 1024

    AI_SERVICE_API_KEY = os.getenv("AI_SERVICE_API_KEY")


    HYBRID_TOP_K = int(
        os.getenv("HYBRID_TOP_K", "20")
    )

    RETRIEVAL_MODE = os.getenv(
        "RETRIEVAL_MODE",
        "hybrid"
    ).strip().lower()

    RRF_K = int(
        os.getenv("RRF_K", "60")
    )


config = Config()

if not config.AI_SERVICE_API_KEY:
    raise RuntimeError(
        "AI_SERVICE_API_KEY is missing"
    )
