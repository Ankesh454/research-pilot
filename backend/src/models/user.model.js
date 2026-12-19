import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        maxlength: 254
    },

    passwordHash: {
        type: String,
        required: true,
        select: false
    },

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    status: {
        type: String,
        enum: ["active", "disabled"],
        default: "active"
    },

    isEmailVerified: {
        type: Boolean,
        default: false
    },

    lastLoginAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});


const User = mongoose.model("User", userSchema);

export default User;
