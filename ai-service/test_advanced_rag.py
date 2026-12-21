from time import perf_counter

from app.rag.pipeline import RAGPipeline


pipeline = RAGPipeline()


user_id = input("Enter user ID: ").strip()

document_id = input("Enter document ID: ").strip()

question = input("Enter question: ").strip()


for mode in ["dense", "hybrid", "advanced"]:

    print("\n" + "=" * 60)
    print(f"RETRIEVAL MODE: {mode.upper()}")
    print("=" * 60)

    start = perf_counter()

    results = pipeline.retrieve_context(
        query=question,
        user_id=user_id,
        document_ids=[document_id],
        top_k=5,
        mode=mode
    )

    latency = (
        perf_counter() - start
    ) * 1000

    for rank, chunk in enumerate(
        results,
        start=1
    ):

        print(f"\nRank: {rank}")

        print(
            "Page:",
            chunk["metadata"].get("page_number")
        )

        print(
            "Similarity:",
            round(chunk["similarity_score"], 4)
        )

        if "bm25_score" in chunk:
            print(
                "BM25:",
                round(chunk["bm25_score"], 4)
            )

        if "rrf_score" in chunk:
            print(
                "RRF:",
                round(chunk["rrf_score"], 6)
            )

        if "rerank_score" in chunk:
            print(
                "Rerank:",
                round(chunk["rerank_score"], 4)
            )

        print("Content:", chunk["content"])

        # Verify ownership
        assert chunk["metadata"].get(
            "user_id"
        ) == user_id

        assert chunk["metadata"].get(
            "document_id"
        ) == document_id

        # Verify cosine similarity range
        assert -1 <= chunk["similarity_score"] <= 1

        # Verify compatibility
        assert chunk["document"] == chunk["content"]

        print("-" * 60)

    ids = [
        chunk["chunk_id"]
        for chunk in results
    ]

    # Verify duplicate removal
    assert len(ids) == len(set(ids))

    assert len(results) <= 5

    print(f"\nTotal chunks: {len(results)}")
    print(f"Latency: {latency:.2f} ms")

    if results:
        print("Integration checks passed!")
    else:
        print("No chunks retrieved. Check IDs and query.")