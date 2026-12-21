def precision_at_k(
    retrieved_ids,
    relevant_ids,
    k=5
):
    if k <= 0:
        return 0.0

    retrieved = set(retrieved_ids[:k])
    relevant = set(relevant_ids)

    hits = len(retrieved.intersection(relevant))

    return hits / k


def recall_at_k(
    retrieved_ids,
    relevant_ids,
    k=5
):
    if k <= 0 or not relevant_ids:
        return 0.0

    retrieved = set(retrieved_ids[:k])
    relevant = set(relevant_ids)

    hits = len(retrieved.intersection(relevant))

    return hits / len(relevant)


def reciprocal_rank(
    retrieved_ids,
    relevant_ids,
    k=5
):
    if k <= 0:
        return 0.0

    relevant = set(relevant_ids)

    for rank, chunk_id in enumerate(
        retrieved_ids[:k],
        start=1
    ):
        if chunk_id in relevant:
            return 1 / rank

    return 0.0


def hit_at_k(
    retrieved_ids,
    relevant_ids,
    k=5
):
    if k <= 0:
        return 0.0

    retrieved = set(retrieved_ids[:k])
    relevant = set(relevant_ids)

    return float(
        bool(retrieved.intersection(relevant))
    )


def f1_at_k(
    retrieved_ids,
    relevant_ids,
    k=5
):
    precision = precision_at_k(
        retrieved_ids,
        relevant_ids,
        k
    )

    recall = recall_at_k(
        retrieved_ids,
        relevant_ids,
        k
    )

    if precision + recall == 0:
        return 0.0

    return (
        2 * precision * recall
        / (precision + recall)
    )


def evaluate_retrieval(
    retrieved_ids,
    relevant_ids,
    k=5
):
    return {
        "precision": precision_at_k(
            retrieved_ids, relevant_ids, k
        ),
        "recall": recall_at_k(
            retrieved_ids, relevant_ids, k
        ),
        "reciprocal_rank": reciprocal_rank(
            retrieved_ids, relevant_ids, k
        ),
        "hit": hit_at_k(
            retrieved_ids, relevant_ids, k
        ),
        "f1": f1_at_k(
            retrieved_ids, relevant_ids, k
        )
    }