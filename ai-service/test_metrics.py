from math import isclose

from evaluation.metrics import evaluate_retrieval


retrieved_ids = [
    "C1", "C3", "C5", "C7", "C8"
]

relevant_ids = [
    "C3", "C7", "C9"
]


results = evaluate_retrieval(
    retrieved_ids=retrieved_ids,
    relevant_ids=relevant_ids,
    k=5
)


for metric, value in results.items():
    print(f"{metric}: {value:.4f}")


assert isclose(results["precision"], 0.4)

assert isclose(results["recall"], 2 / 3)

assert isclose(results["reciprocal_rank"], 0.5)

assert isclose(results["hit"], 1.0)

assert isclose(results["f1"], 0.5)


# Test when no relevant chunks are retrieved
empty_results = evaluate_retrieval(
    retrieved_ids=["C1", "C2"],
    relevant_ids=["C3"],
    k=5
)

assert all(
    value == 0.0
    for value in empty_results.values()
)


print("All evaluation metric tests passed!")