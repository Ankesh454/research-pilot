from sentence_transformers import CrossEncoder

from app.config import config


class Reranker:

    def __init__(self):

        self.model_name = config.RERANKER_MODEL

        # Load pretrained Cross-Encoder
        self.model = CrossEncoder(
            self.model_name,
            max_length=512,
            device="cpu"
        )

    def rerank(
        self,
        query: str,
        chunks: list[dict],
        top_k: int = 5
    ) -> list[dict]:

        if not query.strip() or not chunks or top_k <= 0:
            return []

        # Prepare query-document pairs
        pairs = [
            (query, chunk["content"])
            for chunk in chunks
        ]

        # Generate relevance scores
        scores = self.model.predict(
            pairs,
            batch_size=8,
            show_progress_bar=False
        )

        # Attach scores without modifying input
        ranked_chunks = []

        for chunk, score in zip(chunks, scores):

            ranked_chunks.append({
                **chunk,
                "rerank_score": float(score)
            })

        # Highest relevance score first
        ranked_chunks.sort(
            key=lambda chunk: chunk["rerank_score"],
            reverse=True
        )

        # Return final top-k chunks
        return ranked_chunks[:top_k]