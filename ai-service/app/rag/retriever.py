import logging

from app.config import config

logger = logging.getLogger(__name__)


class RAGRetriever:

    def __init__(
        self,
        embedding_manager,
        vector_store
    ):
        self.embedding_manager = embedding_manager
        self.vector_store = vector_store

    def retrieve(
        self,
        query: str,
        user_id: str,
        document_ids: list[str],
        top_k=config.TOP_K,
        score_threshold=config.SCORE_THRESHOLD
    ):
        if not query.strip():
            raise ValueError("Query cannot be empty")

        if not isinstance(user_id, str) or not user_id.strip():
            raise ValueError("User ID is required")

        if not isinstance(document_ids, list):
            raise ValueError("Document IDs must be a list")

        if not document_ids:
            return []

        if any(
            not isinstance(doc_id, str) or not doc_id.strip()
            for doc_id in document_ids
        ):
            raise ValueError("Invalid document IDs")

        if top_k <= 0:
            raise ValueError("top_k must be positive")

        query_embedding = self.embedding_manager.generate_query_embedding(query)

        retrieved_docs = self.vector_store.search(
            query_embedding=query_embedding,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k,
            score_threshold=score_threshold,
        )

        logger.info(
            "Retrieved %d chunks above threshold %.2f (user=%s, docs=%d, requested_top_k=%d)",
            len(retrieved_docs),
            score_threshold,
            user_id,
            len(document_ids),
            top_k,
        )

        return retrieved_docs
