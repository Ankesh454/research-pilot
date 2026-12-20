import aiClient from "../config/aiClient.js";
import ApiError from "../utils/ApiError.js";

export const indexDocument = async (
    file,
    userId,
    documentId
) => {

    const formData = new FormData();

    const pdfBlob = new Blob(
        [file.buffer],
        {
            type: file.mimetype
        }
    );

    formData.append(
        "file",
        pdfBlob,
        file.originalname
    );

    formData.append(
        "user_id",
        userId.toString()
    );

    formData.append(
        "document_id",
        documentId.toString()
    );

    try {

        const response = await aiClient.post(
            "/api/documents/upload",
            formData
        );

        return response.data;

    } catch (error) {

        if (
            error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT"
        ) {
            throw new ApiError(
                504,
                "PDF processing timed out"
            );
        }

        if (
            error.code === "ECONNREFUSED" ||
            error.response?.status === 503
        ) {
            throw new ApiError(
                503,
                "AI service is unavailable"
            );
        }

        if (error.response?.status === 422) {
            throw new ApiError(
                422,
                "PDF could not be processed"
            );
        }

        throw new ApiError(
            502,
            "PDF indexing failed"
        );
    }
};

export const deleteDocumentVectors = async (
    userId,
    documentId
) => {

    try {

        const response = await aiClient.delete(
            `/api/documents/${documentId.toString()}`,
            {
                params: {
                    user_id: userId.toString()
                }
            }
        );

        if (response.data?.status !== "success") {

            throw new ApiError(
                502,
                "Invalid vector deletion response"
            );
        }

        return response.data;

    } catch (error) {

        if (error instanceof ApiError) {
            throw error;
        }

        if (
            error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT"
        ) {
            throw new ApiError(
                504,
                "Vector deletion timed out"
            );
        }

        if (
            !error.response ||
            error.response?.status === 503
        ) {
            throw new ApiError(
                503,
                "AI service is unavailable"
            );
        }

        throw new ApiError(
            502,
            "Failed to delete document vectors"
        );
    }
};