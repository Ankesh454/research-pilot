import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        immutable: true
    },

    tokenHash: {
        type: String,
        required: true,
        unique: true,
        select: false
    },

    familyId: {
        type: String,
        required: true
    },

    userAgent: {
        type: String,
        default: null,
        maxlength: 500
    },

    expiresAt: {
        type: Date,
        required: true
    },

    revokedAt: {
        type: Date,
        default: null
    },

    replacedAt: {
        type: Date,
        default: null
    },

    replacementTokenHash: {
        type: String,
        default: null,
        select: false
    },

    lastUsedAt: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true
});


sessionSchema.index({
    expiresAt: 1
}, {
    expireAfterSeconds: 0
});


sessionSchema.index({
    userId: 1,
    revokedAt: 1
});


sessionSchema.index({
    familyId: 1
});


const Session = mongoose.model(
    "Session",
    sessionSchema
);

export default Session;
