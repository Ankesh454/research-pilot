import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true
    },

    title: {
        type: String,
        default: "New Research Chat",
        trim: true,
        maxlength: 150
    },

    documentIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Document"
    }],

    isArchived: {
        type: Boolean,
        default: false
    },

    lastMessageAt: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true
});


conversationSchema.index({
    userId: 1,
    isArchived: 1,
    lastMessageAt: -1
});


const Conversation = mongoose.model(
    "Conversation",
    conversationSchema
);

export default Conversation;
