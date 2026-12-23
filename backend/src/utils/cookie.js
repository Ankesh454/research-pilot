
import { env } from "../config/env.js";

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    // Browser requests are same-origin through the Vercel /api rewrite.
    // Lax avoids third-party cookie restrictions in mobile browsers.
    sameSite: "lax",
    path: "/"
};

const refreshCookieOptions = {
    ...cookieOptions,
    path: "/api/auth"
};


export const setAccessTokenCookie = (res, token) => {
    res.cookie("accessToken", token, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000
    });
};

export const setRefreshTokenCookie = (res, token, expiresAt) => {
    res.cookie("refreshToken", token, {
        ...refreshCookieOptions,
        expires: expiresAt,
        maxAge: Math.max(0, expiresAt.getTime() - Date.now())
    });
};

export const clearAccessTokenCookie = (res) => {
    res.clearCookie("accessToken", cookieOptions);
};

export const clearRefreshTokenCookie = (res) => {
    res.clearCookie("refreshToken", refreshCookieOptions);
};
