import mongoose from "mongoose";


const citationSchema = new mongoose.Schema({

    citationId: {
        type: String,
        required: true
    },

    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document",
        required: true
    },

    fileName: {
        type: String,
        required: true
    },

    pageNumber: {
        type: Number,
        required: true,
        min: 1
    },

    similarityScore: {
        type: Number,
        required: true,
        min: -1,
        max: 1
    },

    content: {
        type: String,
        required: true
    }

}, {
    _id: false
});


const messageSchema = new mongoose.Schema({

    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Conversation",
        required: true,
        immutable: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true
    },

    role: {
        type: String,
        enum: ["user", "assistant"],
        required: true
    },

    content: {
        type: String,
        required: true,
        maxlength: 50000
    },

    citations: {
        type: [citationSchema],
        default: []
    },

    retrievedChunks: {
        type: Number,
        default: 0,
        min: 0
    },

    model: {
        type: String,
        default: null
    },

    latencyMs: {
        type: Number,
        default: null,
        min: 0
    },

    finishReason: {
        type: String,
        default: null
    },

    isTruncated: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});


messageSchema.index({
    userId: 1,
    conversationId: 1,
    createdAt: 1,
    _id: 1
});


const Message = mongoose.model(
    "Message",
    messageSchema
);

export default Message;
