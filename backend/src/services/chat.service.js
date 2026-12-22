import axios from "axios";

import aiClient from "../config/aiClient.js";
import { env } from "../config/env.js";

import ApiError from "../utils/ApiError.js";


export const askResearchQuestion = async (
    question,
    userId,
    documentIds,
    topK = 8,
    requestId = "unknown",
    conversationHistory = []
) => {
    const startTime = Date.now();
    const timeoutMs = env.AI_SERVICE_TIMEOUT;

    try {

        const response = await aiClient.post(
            "/api/chat",
            {
                question: question,
                user_id: userId,
                document_ids: documentIds,
                top_k: topK,
                conversation_history: conversationHistory
            },
            {
                headers: {
                    "X-Request-Id": requestId
                }
            }
        );

        return response.data;

    } catch (error) {
        const durationMs = Date.now() - startTime;

        if (!axios.isAxiosError(error)) {
            console.error("[chat.service] Non-Axios error", {
                requestId,
                durationMs,
                errorName: error?.name,
                errorMessage: error?.message
            });
            throw error;
        }

        const upstreamStatus = error.response?.status ?? null;
        const rawDetail = error.response?.data?.detail;
        const upstreamDetail =
            typeof rawDetail === "string" ? rawDetail.slice(0, 200) : null;

        console.error("[chat.service] AI service request failed", {
            requestId,
            errorCode: error.code || null,
            errorMessage: error.message,
            upstreamStatus,
            upstreamDetail,
            durationMs,
            timeoutMs
        });

        if (
            error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT" ||
            upstreamStatus === 504
        ) {
            throw new ApiError(
                504,
                upstreamDetail || "AI service request timed out"
            );
        }

        if (upstreamStatus === 429 || upstreamStatus === 503) {
            throw new ApiError(
                503,
                upstreamDetail || "AI service temporarily unavailable"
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
            upstreamDetail || "AI service failed to process the request"
        );
    }
};
