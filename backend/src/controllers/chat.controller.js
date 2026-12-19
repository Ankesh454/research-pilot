import asyncHandler from "../utils/asyncHandler.js";

import ApiResponse from "../utils/ApiResponse.js";

import {
    askResearchQuestion
} from "../services/chat.service.js";


export const chat = asyncHandler(
    async (req, res) => {

        const {
            question,
            top_k
        } = req.body;

        const result = await askResearchQuestion(
            question,
            top_k
        );

        return res.status(200).json(

            new ApiResponse(
                200,
                result,
                "Answer generated successfully"
            )

        );
    }
);
