
import mongoose from "mongoose";

import User from "../models/user.model.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import { verifyAccessToken } from "../utils/token.js";


export const authenticate = asyncHandler(
    async (req, res, next) => {

        const token = req.cookies?.accessToken;

        if (!token) {

            throw new ApiError(
                401,
                "Authentication required"
            );

        }

        let decoded;

        try {

            decoded = verifyAccessToken(token);

        } catch (error) {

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

        next();

    }
);
