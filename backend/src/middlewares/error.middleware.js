import ApiError from "../utils/ApiError.js";
import multer from "multer";
import { env } from "../config/env.js";
import { clearRefreshTokenCookie } from "../utils/cookie.js";
export const errorHandler = (
    error,
    req,
    res,
    next
) => {

    const requestPath = req.originalUrl?.split("?")[0] || req.path;

    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof ApiError) {

        if (requestPath === "/api/auth/refresh" && error.statusCode === 401) {
            clearRefreshTokenCookie(res);
        }

        if (env.AUTH_DIAGNOSTICS && requestPath.startsWith("/api/auth/")) {
            console.info("[auth] request-failed", {
                endpoint: requestPath,
                method: req.method,
                status: error.statusCode,
                errorType: error.name,
                refreshCookiePresent: Boolean(req.cookies?.refreshToken),
                accessCookiePresent: Boolean(req.cookies?.accessToken),
                origin: req.get("Origin") || null
            });
        }

        return res.status(error.statusCode).json({
            success: false,
            statusCode: error.statusCode,
            message: error.message,
            errors: error.errors
        });
    }

    if (error.type === "entity.parse.failed") {

        return res.status(400).json({
            success: false,
            statusCode: 400,
            message: "Invalid JSON request"
        });
    }

    if (error.type === "entity.too.large") {

        return res.status(413).json({
            success: false,
            statusCode: 413,
            message: "Request body too large"
        });
    }

    console.error(
        "Unexpected error:",
        error.name
    );
    
    if (error instanceof multer.MulterError) {

        const statusCode =
            error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

        const message =
            error.code === "LIMIT_FILE_SIZE"
                ? "PDF size must not exceed 10 MiB"
                : "Invalid file upload";

        return res.status(statusCode).json({
            success: false,
            statusCode,
            message,
            errors: []
        });
    }

    return res.status(500).json({
        success: false,
        statusCode: 500,
        message: "Internal server error"
    });
};
