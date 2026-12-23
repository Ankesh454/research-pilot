import asyncHandler from "../utils/asyncHandler.js";

import ApiResponse from "../utils/ApiResponse.js";
import {
    registerUser,
    loginUser,
} from "../services/auth.service.js";

import {
    setAccessTokenCookie,
    setRefreshTokenCookie,
    clearAccessTokenCookie,
    clearRefreshTokenCookie
} from "../utils/cookie.js";
import { createSession, rotateSession, revokeSession } from "../services/session.service.js";
import { env } from "../config/env.js";

const authDiagnostic = (event, details = {}) => {
    if (env.AUTH_DIAGNOSTICS) console.info("[auth]", event, details);
};

export const register = asyncHandler(

    async (req, res) => {

        const user = await registerUser(
            req.body
        );

        return res.status(201).json(

            new ApiResponse(
                201,
                user,
                "User registered successfully"
            )

        );

    }

);



export const login = asyncHandler(async (req, res) => {

    const { user, accessToken } = await loginUser(req.body);
    const session = await createSession(user.id, req.get("User-Agent") || null);

    // A fresh credential check always starts a new independent device session.
    // Remove stale host-only cookie variants before installing the new pair.
    clearAccessTokenCookie(res);
    clearRefreshTokenCookie(res);
    setAccessTokenCookie(res, accessToken);
    setRefreshTokenCookie(res, session.refreshToken, session.expiresAt);
    authDiagnostic("login", {
        status: 200,
        origin: req.get("Origin") || null,
        refreshCookiePresentBeforeLogin: Boolean(req.cookies?.refreshToken),
        accessCookieSet: true,
        refreshCookieSet: true
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            user,
            "Login successful"
        )
    );

});

export const refresh = asyncHandler(async (req, res) => {
    const rotated = await rotateSession(req.cookies?.refreshToken);
    setAccessTokenCookie(res, rotated.accessToken);
    setRefreshTokenCookie(res, rotated.refreshToken, rotated.expiresAt);
    authDiagnostic("refresh", {
        status: 200,
        refreshCookiePresent: Boolean(req.cookies?.refreshToken),
        origin: req.get("Origin") || null
    });
    return res.status(200).json(new ApiResponse(200, rotated.user, "Session refreshed"));
});

export const getMe = (req, res) => {

    return res.status(200).json(
        new ApiResponse(
            200,
            req.user,
            "User fetched successfully"
        )
    );

};

export const logout = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    await revokeSession(refreshToken);
    clearAccessTokenCookie(res);
    clearRefreshTokenCookie(res);
    authDiagnostic("logout", {
        reason: "explicit",
        refreshCookiePresent: Boolean(refreshToken),
        origin: req.get("Origin") || null
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Logout successful"
        )
    );

});
