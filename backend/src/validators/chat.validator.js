export const validateChat = (body) => {

    const errors = [];

    const question =
        typeof body?.question === "string"
            ? body.question.trim()
            : "";

    const conversationId =
        body?.conversation_id;

    const topK =
        body?.top_k === undefined
            ? 8
            : body.top_k;


    // Validate question

    if (!question) {

        errors.push({
            field: "question",
            message: "Question cannot be empty"
        });

    } else if (question.length > 2000) {

        errors.push({
            field: "question",
            message: "Question is too long"
        });
    }


    // Validate conversation ID

    if (
        typeof conversationId !== "string" ||
        !/^[0-9a-fA-F]{24}$/.test(conversationId)
    ) {

        errors.push({
            field: "conversation_id",
            message: "Invalid conversation ID"
        });
    }


    // Validate top_k

    if (
        !Number.isInteger(topK) ||
        topK < 1 ||
        topK > 20
    ) {

        errors.push({
            field: "top_k",
            message: "top_k must be an integer from 1 to 20"
        });
    }


    return {

        value: {

            question,

            conversation_id:
                typeof conversationId === "string"
                    ? conversationId.toLowerCase()
                    : "",

            top_k: topK

        },

        errors
    };
};