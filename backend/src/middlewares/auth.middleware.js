
import mongoose from "mongoose";

import User from "../models/user.model.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import { verifyAccessToken } from "../utils/token.js";
import { env } from "../config/env.js";

const logVerification = (req, status, reason = undefined) => {
    if (!env.AUTH_DIAGNOSTICS) return;
    console.info("[auth] verification", {
        status,
        reason,
        accessCookiePresent: Boolean(req.cookies?.accessToken),
        origin: req.get("Origin") || null
    });
};


export const authenticate = asyncHandler(
    async (req, res, next) => {

        const token = req.cookies?.accessToken;

        if (!token) {
            logVerification(req, 401, "access-cookie-missing");

            throw new ApiError(
                401,
                "Authentication required"
            );

        }

        let decoded;

        try {

            decoded = verifyAccessToken(token);

        } catch (error) {
            logVerification(req, 401, error.name === "TokenExpiredError"
                ? "access-token-expired"
                : "access-token-invalid");

            throw new ApiError(
                401,
                "Invalid or expired access token"
            );

        }

        if (!mongoose.isObjectIdOrHexString(decoded.sub)) {

            throw new ApiError(
                401,
                "Invalid user identity"
            );

        }

        const user = await User.findOne({
            _id: decoded.sub,
            status: "active"
        }).select(
            "_id name email role isEmailVerified"
        );

        if (!user) {
            logVerification(req, 401, "user-unavailable");

            throw new ApiError(
                401,
                "User account unavailable"
            );

        }

        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            isEmailVerified: user.isEmailVerified
        };

        logVerification(req, 200);

        next();

    }
);
