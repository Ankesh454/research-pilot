
import { randomUUID } from "node:crypto";

import Session from "../models/session.model.js";
import User from "../models/user.model.js";
import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken,
    getRefreshTokenExpiry
} from "../utils/token.js";


export const createSession = async (
    userId,
    userAgent = null
) => {

    const refreshToken = generateRefreshToken();

    const tokenHash = hashRefreshToken(refreshToken);

    const familyId = randomUUID();

    const expiresAt = getRefreshTokenExpiry();

    const session = await Session.create({
        userId,
        tokenHash,
        familyId,
        userAgent,
        expiresAt
    });

    return {
        sessionId: session._id.toString(),
        refreshToken,
        expiresAt
    };
};


export const rotateSession = async (refreshToken) => {

    if (typeof refreshToken !== "string" || refreshToken.length < 32) {
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    const tokenHash = hashRefreshToken(refreshToken);

    const transaction = await mongoose.startSession();

    try {

        const result = await transaction.withTransaction(
            async () => {

                const session = await Session.findOne({
                    tokenHash
                }).session(transaction);

                if (!session) {
                    return { status: "invalid" };
                }

                const now = new Date();

                if (session.revokedAt) {

                    await Session.updateMany(
                        {
                            familyId: session.familyId,
                            revokedAt: null
                        },
                        {
                            $set: { revokedAt: now }
                        },
                        { session: transaction }
                    );

                    return { status: "invalid" };
                }

                if (session.expiresAt <= now) {
                    return { status: "invalid" };
                }

                const user = await User.findOne({
                    _id: session.userId,
                    status: "active"
                }).session(transaction);

                if (!user) {
                    return { status: "invalid" };
                }

                const newRefreshToken =
                    generateRefreshToken();

                const newTokenHash =
                    hashRefreshToken(newRefreshToken);

                session.revokedAt = now;
                session.lastUsedAt = now;

                await session.save({
                    session: transaction
                });

                await Session.create(
                    [{
                        userId: session.userId,
                        tokenHash: newTokenHash,
                        familyId: session.familyId,
                        userAgent: session.userAgent,
                        expiresAt: session.expiresAt
                    }],
                    { session: transaction }
                );

                const accessToken = generateAccessToken({
                    id: user._id.toString(),
                    role: user.role
                });

                return {
                    status: "success",
                    accessToken,
                    refreshToken: newRefreshToken,
                    expiresAt: session.expiresAt,
                    user: {
                        id: user._id.toString(),
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        isEmailVerified: user.isEmailVerified,
                        createdAt: user.createdAt
                    }
                };
            }
        );

        if (result.status !== "success") {

            throw new ApiError(
                401,
                "Invalid or expired refresh token"
            );
        }

        return {
            accessToken: result.accessToken,
            refreshToken: result.refreshToken,
            expiresAt: result.expiresAt,
            user: result.user
        };

    } finally {

        await transaction.endSession();

    }
};

export const revokeSession = async (refreshToken) => {
    if (!refreshToken) return;
    await Session.updateOne(
        { tokenHash: hashRefreshToken(refreshToken), revokedAt: null },
        { $set: { revokedAt: new Date() } }
    );
};
