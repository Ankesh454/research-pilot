import axios from "axios";

import aiClient from "../config/aiClient.js";

import ApiError from "../utils/ApiError.js";


export const askResearchQuestion = async (
    question,
    userId,
    documentIds,
    topK = 5
) => {

    try {

        const response = await aiClient.post(
            "/api/chat",
            {
                question: question,
                user_id: userId,
                document_ids: documentIds,
                top_k: topK
            }
        );

        return response.data;

    } catch (error) {

        if (!axios.isAxiosError(error)) {
            throw error;
        }

        if (
            error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT"
        ) {

            throw new ApiError(
                504,
                "AI service request timed out"
            );
        }

        const status = error.response?.status;

        if (status === 429 || status === 503) {

            throw new ApiError(
                503,
                "AI service temporarily unavailable"
            );
        }

        if (!error.response) {

            throw new ApiError(
                503,
                "Unable to connect to AI service"
            );
        }

        throw new ApiError(
            502,
            "AI service failed to process the request"
        );
    }
};
