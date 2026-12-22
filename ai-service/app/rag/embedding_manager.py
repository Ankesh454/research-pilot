import logging
from qdrant_client.http import models
from app.config import config

logger = logging.getLogger(__name__)


def _normalize_qdrant_model_name(model_name: str) -> str:
    """Map legacy local SentenceTransformer names to Qdrant Cloud Inference IDs."""
    raw = (model_name or "").strip().lower()
    if raw in (
        "all-minilm-l6-v2",
        "sentence-transformers/all-minilm-l6-v2",
    ):
        return "sentence-transformers/all-minilm-l6-v2"
    return (model_name or "").strip()


class EmbeddingManager:
    """
    Lightweight embedding manager backed by Qdrant Cloud Inference.
    Generates zero local PyTorch/SentenceTransformers memory overhead.
    """

    def __init__(
        self,
        model_name: str = config.QDRANT_EMBEDDING_MODEL,
        dimension: int = config.EMBEDDING_DIMENSION,
    ):
        self.model_name = _normalize_qdrant_model_name(model_name)
        self.dimension = int(dimension)
        self.uses_cloud_inference = True

        logger.info(
            "EmbeddingManager configured for Qdrant Cloud Inference (model=%s, dim=%d)",
            self.model_name,
            self.dimension,
        )

    def generate_embeddings(self, texts: list[str]) -> list[models.Document]:
        """Return Qdrant Inference Document descriptors for batch server-side embedding."""
        if not texts:
            raise ValueError("No texts provided")

        return [
            models.Document(text=text, model=self.model_name)
            for text in texts
        ]

    def generate_query_embedding(self, query: str) -> models.Document:
        """Return a Qdrant Inference Document descriptor for query embedding."""
        if not query or not query.strip():
            raise ValueError("Query cannot be empty")

        return models.Document(text=query.strip(), model=self.model_name)
