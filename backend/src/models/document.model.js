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

    storageKey: {
        type: String,
        required: true,
        unique: true
    },

    storageProvider: {
        type: String,
        enum: ["cloudflare-r2"],
        default: "cloudflare-r2"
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

    fileHash: {
        type: String,
        required: true,
        match: /^[a-f0-9]{64}$/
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
            "pending",
            "uploaded",
            "processing",
            "indexed",
            "failed",
            "deleting"
        ],
        default: "pending"
    },

    indexedAt: {
        type: Date,
        default: null
    },

    errorMessage: {
        type: String,
        default: null,
        maxlength: 500
    }

}, {
    timestamps: true
});


documentSchema.index({
    userId: 1,
    createdAt: -1
});

documentSchema.index({
    userId: 1,
    fileHash: 1
}, {
    unique: true
});


const Document = mongoose.model(
    "Document",
    documentSchema
);

export default Document;
