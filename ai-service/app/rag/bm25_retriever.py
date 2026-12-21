import re

from rank_bm25 import BM25Okapi


class BM25Retriever:

    def __init__(self, vector_store):
        self.vector_store = vector_store

    @staticmethod
    def tokenize(text: str) -> list[str]:
        return re.findall(r"\w+", text.lower())

    def retrieve(
        self,
        query: str,
        user_id: str,
        document_ids: list[str],
        top_k: int = 20
    ) -> list[dict]:

        if not query.strip() or top_k <= 0:
            return []

        # 1. Fetch authorized document chunks
        chunks = self.vector_store.get_document_chunks(
            user_id=user_id,
            document_ids=document_ids
        )

        if not chunks:
            return []

        # 2. Tokenize chunks and skip empty tokens
        valid_chunks = []
        corpus = []

        for chunk in chunks:
            tokens = self.tokenize(chunk["content"])

            if tokens:
                valid_chunks.append(chunk)
                corpus.append(tokens)

        if not corpus:
            return []

        # 3. Prepare query tokens
        query_tokens = self.tokenize(query)

        if not query_tokens:
            return []

        # 4. Initialize BM25
        bm25 = BM25Okapi(
            corpus,
            k1=1.5,
            b=0.75
        )

        # 5. Calculate relevance scores
        scores = bm25.get_scores(query_tokens)

        # 6. Rank matching chunks
        query_terms = set(query_tokens)

        ranked_indices = sorted(
            (
                i for i, tokens in enumerate(corpus)
                if query_terms.intersection(tokens)
            ),
            key=lambda i: scores[i],
            reverse=True
        )

        # 7. Prepare final results
        results = []

        for index in ranked_indices[:top_k]:
            chunk = valid_chunks[index]

            results.append({
                "chunk_id": chunk["chunk_id"],
                "content": chunk["content"],
                "metadata": chunk["metadata"],
                "bm25_score": float(scores[index])
            })

        return results