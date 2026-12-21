class HybridRetriever:

    def __init__(
        self,
        dense_retriever,
        bm25_retriever,
        rrf_k: int = 60
    ):
        self.dense_retriever = dense_retriever
        self.bm25_retriever = bm25_retriever
        self.rrf_k = rrf_k

    def reciprocal_rank_fusion(
        self,
        ranked_lists: list[list[dict]],
        top_k: int
    ) -> list[dict]:

        fused_chunks = {}

        for ranked_list in ranked_lists:

            seen_ids = set()

            for rank, chunk in enumerate(
                ranked_list,
                start=1
            ):
                chunk_id = chunk["chunk_id"]

                # Avoid duplicate contributions
                # from the same retriever
                if chunk_id in seen_ids:
                    continue

                seen_ids.add(chunk_id)

                score = 1 / (self.rrf_k + rank)

                if chunk_id not in fused_chunks:
                    fused_chunks[chunk_id] = {
                        **chunk,
                        "rrf_score": 0.0
                    }
                else:
                    # Preserve both retrieval scores
                    if "similarity_score" in chunk:
                        fused_chunks[chunk_id][
                            "similarity_score"
                        ] = chunk["similarity_score"]

                    if "bm25_score" in chunk:
                        fused_chunks[chunk_id][
                            "bm25_score"
                        ] = chunk["bm25_score"]

                fused_chunks[chunk_id]["rrf_score"] += score

        # Sort by combined RRF score
        ranked_chunks = sorted(
            fused_chunks.values(),
            key=lambda chunk: chunk["rrf_score"],
            reverse=True
        )

        return ranked_chunks[:top_k]

    def retrieve(
        self,
        query: str,
        user_id: str,
        document_ids: list[str],
        top_k: int = 20
    ) -> list[dict]:

        if (
            not query.strip()
            or not user_id
            or not document_ids
            or top_k <= 0
        ):
            return []

        # 1. Dense retrieval
        dense_results = self.dense_retriever.retrieve(
            query=query,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k
        )

        # 2. Sparse retrieval
        sparse_results = self.bm25_retriever.retrieve(
            query=query,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k
        )

        # 3. Combine results using RRF
        return self.reciprocal_rank_fusion(
            ranked_lists=[
                dense_results,
                sparse_results
            ],
            top_k=top_k
        )