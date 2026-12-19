from app.config import config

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
        top_k=config.TOP_K,
        score_threshold=config.SCORE_THRESHOLD
    ):

        if not query.strip():
            raise ValueError("Query cannot be empty")

        if top_k <= 0:
            raise ValueError("top_k must be positive")

        total_chunks = self.vector_store.count()

        if total_chunks == 0:
            print("Vector store is empty")
            return []

        top_k = min(top_k, total_chunks)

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
                    "metadata": metadata or {},
                    "distance": float(distance),
                    "similarity_score": float(
                        similarity_score
                    ),
                    "rank": len(retrieved_docs) + 1
                })

        print(
            "Retrieved chunks:",
            len(retrieved_docs)
        )

        return retrieved_docs
