export const validateChat = (body) => {
    const errors = [];
    const question = typeof body?.question === "string" ? body.question.trim() : "";
    const topK = body?.top_k === undefined ? 5 : body.top_k;
    if (!question) errors.push({ field: "question", message: "Question cannot be empty" });
    else if (question.length > 2000) errors.push({ field: "question", message: "Question is too long" });
    if (!Number.isInteger(topK) || topK < 1 || topK > 20) errors.push({ field: "top_k", message: "top_k must be an integer from 1 to 20" });
    return { value: { question, top_k: topK }, errors };
};
