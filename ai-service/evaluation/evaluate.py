import json

from pathlib import Path
from time import perf_counter
from statistics import mean

from app.rag.pipeline import RAGPipeline
from evaluation.metrics import evaluate_retrieval


DATASET_PATH = Path(__file__).parent / "dataset.json"

MODES = ["dense", "hybrid", "advanced"]

TOP_K = 5


def load_dataset():

    with open(DATASET_PATH, "r", encoding="utf-8") as file:

        return json.load(file)


def evaluate_mode(
    pipeline,
    dataset,
    user_id,
    document_id,
    mode
):

    question_results = []

    for sample in dataset:

        question = sample["question"]

        relevant_ids = sample["relevant_chunk_ids"]

        # Measure retrieval latency
        start = perf_counter()

        chunks = pipeline.retrieve_context(
            query=question,
            user_id=user_id,
            document_ids=[document_id],
            top_k=TOP_K,
            mode=mode
        )

        latency_ms = (
            perf_counter() - start
        ) * 1000

        # Extract retrieved chunk IDs
        retrieved_ids = [
            chunk["chunk_id"]
            for chunk in chunks
        ]

        # Calculate evaluation metrics
        metrics = evaluate_retrieval(
            retrieved_ids=retrieved_ids,
            relevant_ids=relevant_ids,
            k=TOP_K
        )

        result = {
            "question_id": sample["id"],
            "question": question,
            "retrieved_ids": retrieved_ids,
            "relevant_ids": relevant_ids,
            **metrics,
            "latency_ms": latency_ms
        }

        question_results.append(result)

        print(
            f"{sample['id']} | "
            f"Precision: {metrics['precision']:.3f} | "
            f"Recall: {metrics['recall']:.3f} | "
            f"RR: {metrics['reciprocal_rank']:.3f} | "
            f"Latency: {latency_ms:.2f} ms"
        )

    # Aggregate metrics across all questions
    summary = {
        "precision_at_5": mean(
            r["precision"] for r in question_results
        ),

        "recall_at_5": mean(
            r["recall"] for r in question_results
        ),

        "mrr_at_5": mean(
            r["reciprocal_rank"]
            for r in question_results
        ),

        "hit_rate_at_5": mean(
            r["hit"] for r in question_results
        ),

        "f1_at_5": mean(
            r["f1"] for r in question_results
        ),

        "avg_latency_ms": mean(
            r["latency_ms"] for r in question_results
        )
    }

    return {
        "summary": summary,
        "questions": question_results
    }


def main():

    dataset = load_dataset()

    if not dataset:
        raise ValueError("Evaluation dataset is empty")

    pipeline = RAGPipeline()

    user_id = input("Enter user ID: ").strip()

    document_id = input("Enter document ID: ").strip()

    # Validate ground truth against actual Qdrant Cloud collection
    available_chunks = (
        pipeline.vector_store.get_document_chunks(
            user_id=user_id,
            document_ids=[document_id]
        )
    )

    available_ids = {
        chunk["chunk_id"]
        for chunk in available_chunks
    }

    if not available_ids:
        raise ValueError("No authorized chunks found")

    for sample in dataset:

        relevant_ids = set(
            sample["relevant_chunk_ids"]
        )

        missing_ids = relevant_ids - available_ids

        if missing_ids:
            raise ValueError(
                f"Invalid ground truth in {sample['id']}: "
                f"{missing_ids}"
            )

    print("\nDataset validation passed!")

    results = {}

    # Evaluate all retrieval modes
    for mode in MODES:

        print("\n" + "=" * 60)
        print(f"EVALUATING: {mode.upper()}")
        print("=" * 60)

        # Warm-up: exclude initial model loading
        pipeline.retrieve_context(
            query=dataset[0]["question"],
            user_id=user_id,
            document_ids=[document_id],
            top_k=TOP_K,
            mode=mode
        )

        results[mode] = evaluate_mode(
            pipeline=pipeline,
            dataset=dataset,
            user_id=user_id,
            document_id=document_id,
            mode=mode
        )

    # Print comparison table
    print("\n" + "=" * 70)
    print("FINAL RAG EVALUATION REPORT")
    print("=" * 70)

    print(
        f"{'Metric':<22}"
        f"{'Dense':>14}"
        f"{'Hybrid':>14}"
        f"{'Advanced':>14}"
    )

    for metric in results["dense"]["summary"]:

        dense = results["dense"]["summary"][metric]

        hybrid = results["hybrid"]["summary"][metric]

        advanced = results["advanced"]["summary"][metric]

        print(
            f"{metric:<22}"
            f"{dense:>14.4f}"
            f"{hybrid:>14.4f}"
            f"{advanced:>14.4f}"
        )

    # Save complete report
    output_path = (
        Path(__file__).parent / "results.json"
    )

    with open(output_path, "w", encoding="utf-8") as file:

        json.dump(
            results,
            file,
            indent=4
        )

    print(f"\nReport saved to: {output_path}")


if __name__ == "__main__":
    main()