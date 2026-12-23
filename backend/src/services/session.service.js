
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
import { env } from "../config/env.js";
import {
    deriveReplacementToken,
    isWithinRotationGrace
} from "../utils/refreshRotation.js";

const diagnostic = (event, details) => {
    if (env.AUTH_DIAGNOSTICS) console.info("[auth]", event, details);
};

const toSafeUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt
});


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
        diagnostic("refresh-rejected", {
            reason: "cookie-missing-or-malformed",
            refreshCookiePresent: Boolean(refreshToken)
        });
        throw new ApiError(401, "Invalid or expired refresh token");
    }

    const tokenHash = hashRefreshToken(refreshToken);

    const transaction = await mongoose.startSession();

    try {

        const result = await transaction.withTransaction(
            async () => {

                const session = await Session.findOne({
                    tokenHash
                }).select("+replacementTokenHash").session(transaction);

                if (!session) {
                    diagnostic("refresh-rejected", {
                        reason: "token-not-found",
                        refreshCookiePresent: true
                    });
                    return { status: "invalid" };
                }

                const now = new Date();

                if (session.revokedAt) {

                    const withinRetryGrace = isWithinRotationGrace(session.replacedAt, now);

                    if (withinRetryGrace && session.replacementTokenHash) {
                        const replacementToken = deriveReplacementToken(
                            refreshToken,
                            session._id.toString(),
                            session.replacedAt,
                            env.JWT_ACCESS_SECRET
                        );
                        const replacementHash = hashRefreshToken(replacementToken);
                        const replacementSession = await Session.findOne({
                            tokenHash: replacementHash,
                            familyId: session.familyId,
                            revokedAt: null,
                            expiresAt: { $gt: now }
                        }).session(transaction);
                        const user = replacementSession && await User.findOne({
                            _id: session.userId,
                            status: "active"
                        }).session(transaction);

                        if (user && replacementHash === session.replacementTokenHash) {
                            diagnostic("refresh-replay-accepted", {
                                reason: "concurrent-rotation-retry",
                                tokenFound: true,
                                expired: false
                            });
                            return {
                                status: "success",
                                accessToken: generateAccessToken({
                                    id: user._id.toString(),
                                    role: user.role
                                }),
                                refreshToken: replacementToken,
                                expiresAt: replacementSession.expiresAt,
                                user: toSafeUser(user)
                            };
                        }
                    }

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

                    diagnostic("refresh-rejected", {
                        reason: "revoked-token-reuse-outside-grace",
                        tokenFound: true,
                        expired: session.expiresAt <= now
                    });

                    return { status: "invalid" };
                }

                if (session.expiresAt <= now) {
                    diagnostic("refresh-rejected", {
                        reason: "session-expired",
                        tokenFound: true,
                        expired: true
                    });
                    return { status: "invalid" };
                }

                const user = await User.findOne({
                    _id: session.userId,
                    status: "active"
                }).session(transaction);

                if (!user) {
                    diagnostic("refresh-rejected", {
                        reason: "user-unavailable",
                        tokenFound: true,
                        expired: false
                    });
                    return { status: "invalid" };
                }

                const replacedAt = now;
                const newRefreshToken = deriveReplacementToken(
                    refreshToken,
                    session._id.toString(),
                    replacedAt,
                    env.JWT_ACCESS_SECRET
                );

                const newTokenHash =
                    hashRefreshToken(newRefreshToken);

                session.revokedAt = now;
                session.lastUsedAt = now;
                session.replacedAt = replacedAt;
                session.replacementTokenHash = newTokenHash;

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
                    user: toSafeUser(user)
                };
            }
        );

        if (result.status !== "success") {

            diagnostic("refresh-rejected", {
                reason: "session-invalid",
                refreshCookiePresent: true
            });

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
