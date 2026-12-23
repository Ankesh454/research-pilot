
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

const clearCookiePaths = (res, name, options, paths) => {
    for (const path of paths) {
        res.clearCookie(name, { ...options, path });
    }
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
    clearCookiePaths(res, "accessToken", cookieOptions, ["/", "/api"]);
};

export const clearRefreshTokenCookie = (res) => {
    // Clear the current scoped cookie and host-only variants from older builds.
    clearCookiePaths(res, "refreshToken", refreshCookieOptions, ["/api/auth", "/api", "/"]);
};
