import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import { uploadPDF, deletePDF } from "../services/cloudinary.service.js";
import Document from "../models/document.model.js";
import {indexDocument, deleteDocumentVectors} from "../services/document.service.js";


export const uploadDocument = asyncHandler(
    async (req, res) => {

        if (!req.file) {
            throw new ApiError(400, "PDF file is required");
        }

        const file = req.file;

        const fileHeader = file.buffer
            .subarray(0, 5)
            .toString("ascii");

        if (fileHeader !== "%PDF-") {
            throw new ApiError(400, "Invalid PDF file");
        }

        if (!req.user?.id) throw new ApiError(401, "Authentication required");
        let result;

        try {
            result = await uploadPDF(file.buffer);
        } catch (error) {
            throw new ApiError(502, "PDF upload failed");
        }

        if (!result?.public_id || result.resource_type !== "raw" || result.type !== "authenticated") {
            if (result?.public_id) {
                try { await deletePDF(result.public_id); }
                catch (cleanupError) { console.error("Cloudinary cleanup failed:", cleanupError.name); }
            }
            throw new ApiError(502, "PDF storage returned an invalid response");
        }

        let document;
        try {
            document = await Document.create({
                userId: req.user.id,
                fileName: file.originalname,
                fileSize: file.size,
                mimeType: "application/pdf",
                publicId: result.public_id,
                resourceType: result.resource_type,
                deliveryType: result.type,
                storageProvider: "cloudinary",
                status: "uploaded"
            });
        } catch (error) {
            try {
                await deletePDF(result.public_id);
            } catch (cleanupError) {
                console.error("Cloudinary cleanup failed:", cleanupError.name);
            }
            throw error;
        }
                
        // Update document status
        document.status = "processing";
        document.errorMessage = null;

        await document.save();

        let indexingResult;

        try {

            // Send PDF to FastAPI
            indexingResult = await indexDocument(
                file,
                req.user.id,
                document._id
            );

            // Validate AI service response
            if (
                indexingResult?.status !== "success" ||
                !Number.isInteger(indexingResult.pages) ||
                indexingResult.pages <= 0 ||
                !Number.isInteger(indexingResult.chunks_processed) ||
                indexingResult.chunks_processed <= 0
            ) {
                throw new Error("Invalid indexing response");
            }

        } catch (error) {

            document.status = "failed";

            document.errorMessage =
                "PDF indexing failed or could not be confirmed";

            await document.save();

            return res.status(201).json(
                new ApiResponse(
                    201,
                    document,
                    "PDF uploaded but indexing was unsuccessful"
                )
            );
        }

        // Update successful indexing metadata
        document.status = "indexed";

        document.totalPages = indexingResult.pages;

        document.totalChunks = indexingResult.chunks_processed;

        document.indexedAt = new Date();

        document.errorMessage = null;

        await document.save();

        return res.status(201).json(
            new ApiResponse(
                201,
                document,
                "PDF uploaded and indexed successfully"
            )
        );
    }
);


export const deleteDocument = asyncHandler(
    async (req, res) => {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {

            throw new ApiError(
                400,
                "Invalid document ID"
            );
        }

        const document = await Document.findOne({
            _id: id,
            userId: req.user.id
        });

        if (!document) {

            throw new ApiError(
                404,
                "Document not found"
            );
        }

        if (document.status === "processing") {

            throw new ApiError(
                409,
                "Document is currently processing"
            );
        }

        // Prevent new chat requests using this document
        document.status = "failed";
        document.errorMessage = "Document deletion pending";

        await document.save();

        // Delete vectors from Qdrant Cloud
        await deleteDocumentVectors(
            req.user.id,
            document._id
        );

        // Delete original PDF from Cloudinary
        try {

            await deletePDF(document.publicId);

        } catch (error) {

            throw new ApiError(
                502,
                "Failed to delete PDF from storage"
            );
        }

        // Delete MongoDB metadata
        await document.deleteOne();

        return res.status(200).json(
            new ApiResponse(
                200,
                null,
                "Document deleted successfully"
            )
        );
    }
);

export const getDocuments = asyncHandler(
    async (req, res) => {

        const documents = await Document.find({
            userId: req.user.id
        })
        .select("fileName fileSize status totalPages totalChunks createdAt")
        .sort({ createdAt: -1 })
        .lean();

        return res.status(200).json(
            new ApiResponse(
                200,
                documents,
                "Documents fetched successfully"
            )
        );
    }
);
