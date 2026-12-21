import crypto from "crypto";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import Document from "../models/document.model.js";
import Message from "../models/message.model.js";

import {
    askResearchQuestion
} from "../services/chat.service.js";

import {
    getOwnedConversation
} from "../services/conversation.service.js";


export const chat = asyncHandler(
    async (req, res) => {

        const {
            question,
            conversation_id,
            top_k
        } = req.body;

        const userId = req.user.id;
        const requestId = req.get("X-Request-Id") || crypto.randomUUID();
        res.set("X-Request-Id", requestId);


        // 1. Verify conversation ownership

        const conversation =
            await getOwnedConversation(
                userId,
                conversation_id
            );


        // 2. Verify selected documents

        const authorizedDocuments =
            await Document.find({

                _id: {
                    $in: conversation.documentIds
                },

                userId,

                status: "indexed"

            })
            .select("_id")
            .lean();


        if (
            authorizedDocuments.length === 0 ||
            authorizedDocuments.length !==
                conversation.documentIds.length
        ) {

            throw new ApiError(
                404,
                "One or more selected documents are unavailable"
            );
        }


        const documentIds =
            authorizedDocuments.map(
                document => document._id.toString()
            );


        // 3. Generate answer using RAG

        const startTime = Date.now();

        const result = await askResearchQuestion(
            question,
            userId,
            documentIds,
            top_k,
            requestId
        );

        const latencyMs =
            Date.now() - startTime;


        // 4. Validate AI response

        if (
            typeof result?.answer !== "string" ||
            !result.answer.trim() ||
            result.answer.length > 50000 ||
            !Array.isArray(result.sources) ||
            !Number.isInteger(result.retrieved_chunks) ||
            result.retrieved_chunks < 0
        ) {
            console.error("[chat.controller] Invalid AI service response", {
                requestId,
                latencyMs,
                answerType: typeof result?.answer,
                answerLength: typeof result?.answer === "string" ? result.answer.length : null,
                answerTrimmedEmpty: typeof result?.answer === "string" ? !result.answer.trim() : true,
                hasSources: Array.isArray(result?.sources),
                retrievedChunks: result?.retrieved_chunks ?? null
            });

            throw new ApiError(
                502,
                "AI service returned an empty or invalid answer. Please try again."
            );
        }


        // 5. Convert citations

        const citations = result.sources.map(
            source => {

                if (
                    !documentIds.includes(
                        source.document_id
                    )
                ) {

                    throw new ApiError(
                        502,
                        "Invalid citation document"
                    );
                }

                return {

                    citationId:
                        source.citation_id,

                    documentId:
                        source.document_id,

                    fileName:
                        source.file_name,

                    pageNumber:
                        source.page_number,

                    similarityScore:
                        source.similarity_score,

                    content:
                        source.content

                };
            }
        );


        // 6. Prepare user message

        const userMessage = new Message({

            conversationId:
                conversation._id,

            userId,

            role: "user",

            content: question

        });


        // 7. Prepare assistant message

        const assistantMessage = new Message({

            conversationId:
                conversation._id,

            userId,

            role: "assistant",

            content: result.answer,

            citations,

            retrievedChunks:
                result.retrieved_chunks,

            latencyMs

        });


        // Validate both before writing

        await userMessage.validate();
        await assistantMessage.validate();


        // 8. Save both messages

        await Message.insertMany([
            userMessage,
            assistantMessage
        ]);


        // 9. Update conversation title

        if (
            conversation.title ===
            "New Research Chat"
        ) {

            conversation.title =
                question.slice(0, 150);
        }


        // 10. Update last activity

        conversation.lastMessageAt =
            new Date();

        await conversation.save();


        // 11. Return final response

        return res.status(200).json(
            new ApiResponse(
                200,
                {
                    conversationId:
                        conversation._id,

                    userMessage,

                    assistantMessage
                },
                "Answer generated successfully"
            )
        );
    }
);