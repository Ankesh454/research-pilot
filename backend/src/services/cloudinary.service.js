
import cloudinary from "../config/cloudinary.js";

export const uploadPDF = (fileBuffer) => {

    return new Promise((resolve, reject) => {

        const uploadStream =
            cloudinary.uploader.upload_stream(
                {
                    resource_type: "raw",
                    type: "authenticated",
                    folder: "researchai/pdfs"
                },
                (error, result) => {

                    if (error) {
                        return reject(error);
                    }

                    resolve(result);
                }
            );

        uploadStream.end(fileBuffer);
    });
};


export const deletePDF = async (publicId) => {

    const result = await cloudinary.uploader.destroy(
        publicId,
        {
            resource_type: "raw",
            type: "authenticated",
            invalidate: true
        }
    );

    if (
        result.result !== "ok" &&
        result.result !== "not found"
    ) {
        throw new Error("Cloudinary deletion failed");
    }

    return result;
};

