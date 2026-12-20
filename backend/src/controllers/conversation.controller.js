import asyncHandler from "../utils/asyncHandler.js";

import ApiResponse from "../utils/ApiResponse.js";

import * as conversationService from
    "../services/conversation.service.js";


// Create conversation

export const createConversation = asyncHandler(
    async (req, res) => {

        const conversation =
            await conversationService.createConversation(
                req.user.id,
                req.body?.document_ids
            );

        return res.status(201).json(
            new ApiResponse(
                201,
                conversation,
                "Conversation created successfully"
            )
        );
    }
);


// List conversations

export const getConversations = asyncHandler(
    async (req, res) => {

        const conversations =
            await conversationService.getConversations(
                req.user.id
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                conversations,
                "Conversations fetched successfully"
            )
        );
    }
);


// Fetch chat history

export const getMessages = asyncHandler(
    async (req, res) => {

        const messages =
            await conversationService.getConversationMessages(
                req.user.id,
                req.params.id
            );

        return res.status(200).json(
            new ApiResponse(
                200,
                messages,
                "Messages fetched successfully"
            )
        );
    }
);


// Delete conversation

export const deleteConversation = asyncHandler(
    async (req, res) => {

        await conversationService.deleteConversation(
            req.user.id,
            req.params.id
        );

        return res.status(200).json(
            new ApiResponse(
                200,
                null,
                "Conversation deleted successfully"
            )
        );
    }
);