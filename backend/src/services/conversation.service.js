import mongoose from "mongoose";

import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import Document from "../models/document.model.js";

import ApiError from "../utils/ApiError.js";


// Create a new conversation

export const createConversation = async (
    userId,
    documentIds
) => {

    if (
        !Array.isArray(documentIds) ||
        documentIds.length < 1 ||
        documentIds.length > 50
    ) {

        throw new ApiError(
            422,
            "Select between 1 and 50 documents"
        );
    }

    const invalidIds = documentIds.some(
        id =>
            typeof id !== "string" ||
            !mongoose.isObjectIdOrHexString(id)
    );

    if (invalidIds) {

        throw new ApiError(
            422,
            "Invalid document ID"
        );
    }

    const uniqueIds = [
        ...new Set(
            documentIds.map(
                id => id.toLowerCase()
            )
        )
    ];

    const documents = await Document.find({
        _id: {
            $in: uniqueIds
        },
        userId,
        status: "indexed"
    })
    .select("_id")
    .lean();

    if (documents.length !== uniqueIds.length) {

        throw new ApiError(
            404,
            "One or more selected documents are unavailable"
        );
    }

    return Conversation.create({

        userId,

        documentIds: uniqueIds,

        title: "New Research Chat"

    });
};


// Get all conversations

export const getConversations = async (
    userId
) => {

    return Conversation.find({

        userId,

        isArchived: false

    })
    .sort({
        lastMessageAt: -1
    })
    .lean();
};


// Verify conversation ownership

export const getOwnedConversation = async (
    userId,
    conversationId
) => {

    if (
        !mongoose.isObjectIdOrHexString(
            conversationId
        )
    ) {

        throw new ApiError(
            400,
            "Invalid conversation ID"
        );
    }

    const conversation = await Conversation.findOne({

        _id: conversationId,

        userId,

        isArchived: false

    });

    if (!conversation) {

        throw new ApiError(
            404,
            "Conversation not found"
        );
    }

    return conversation;
};


// Get conversation messages

export const getConversationMessages = async (
    userId,
    conversationId
) => {

    await getOwnedConversation(
        userId,
        conversationId
    );

    return Message.find({

        userId,

        conversationId

    })
    .sort({
        createdAt: 1,
        _id: 1
    })
    .lean();
};


// Delete conversation and its messages

export const deleteConversation = async (
    userId,
    conversationId
) => {

    const conversation = await getOwnedConversation(
        userId,
        conversationId
    );

    await Message.deleteMany({

        userId,

        conversationId: conversation._id

    });

    await conversation.deleteOne();
};