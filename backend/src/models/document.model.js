import mongoose from "mongoose";

const documentSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true
    },

    fileName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 255
    },

    publicId: {
        type: String,
        required: true
    },

    resourceType: {
        type: String,
        enum: ["raw"],
        default: "raw",
        required: true
    },

    deliveryType: {
        type: String,
        enum: ["authenticated"],
        default: "authenticated",
        required: true
    },

    storageProvider: {
        type: String,
        enum: ["cloudinary"],
        default: "cloudinary"
    },

    mimeType: {
        type: String,
        enum: ["application/pdf"],
        default: "application/pdf"
    },

    fileSize: {
        type: Number,
        required: true,
        min: 1,
        max: 20 * 1024 * 1024
    },

    totalPages: {
        type: Number,
        default: 0,
        min: 0
    },

    totalChunks: {
        type: Number,
        default: 0,
        min: 0
    },

    status: {
        type: String,
        enum: [
            "uploaded",
            "processing",
            "indexed",
            "failed"
        ],
        default: "uploaded"
    },

    indexedAt: {
        type: Date,
        default: null
    },

    errorMessage: {
        type: String,
        default: null
    }

}, {
    timestamps: true
});


documentSchema.index({
    userId: 1,
    createdAt: -1
});


const Document = mongoose.model(
    "Document",
    documentSchema
);

export default Document;
