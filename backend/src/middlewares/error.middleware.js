import ApiError from "../utils/ApiError.js";
import multer from "multer";
export const errorHandler = (
    error,
    req,
    res,
    next
) => {

    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof ApiError) {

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
