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

        total_chunks = self.vector_store.count()

        if total_chunks == 0:
            print("Vector store is empty")
            return []

        top_k = min(top_k, total_chunks)

        where_filter = {
            "$and": [
                {
                    "user_id": user_id
                },
                {
                    "document_id": {
                        "$in": document_ids
                    }
                }
            ]
        }

        query_embedding = (
            self.embedding_manager
            .generate_query_embedding(query)
        )

        results = (
            self.vector_store.collection.query(
                query_embeddings=[
                    query_embedding.tolist()
                ],
                n_results=top_k,
                where=where_filter,
                include=[
                    "documents",
                    "metadatas",
                    "distances"
                ]
            )
        )

        retrieved_docs = []

        if not results["documents"]:
            return retrieved_docs

        ids = results["ids"][0]

        documents = results["documents"][0]

        metadatas = results["metadatas"][0]

        distances = results["distances"][0]

        for doc_id, document, metadata, distance in zip(
            ids,
            documents,
            metadatas,
            distances
        ):

            similarity_score = 1 - distance

            if similarity_score >= score_threshold:

                retrieved_docs.append({
                    "id": doc_id,
                    "document": document,

                    # Common fields for hybrid retrieval
                    "chunk_id": doc_id,
                    "content": document,

                    "metadata": metadata or {},
                    "distance": float(distance),
                    "similarity_score": float(
                        similarity_score
                    ),
                    "rank": len(retrieved_docs) + 1
                })

        logger.info(
            "Retrieved %d/%d candidates above threshold %.2f (user=%s, docs=%d, requested_top_k=%d)",
            len(retrieved_docs),
            len(ids),
            score_threshold,
            user_id,
            len(document_ids),
            top_k
        )

        return retrieved_docs
