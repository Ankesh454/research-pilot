
import multer from "multer";
import ApiError from "../utils/ApiError.js";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {

    if (file.mimetype !== "application/pdf") {
        return cb(
            new ApiError(400, "Only PDF files are allowed"),
            false
        );
    }

    cb(null, true);
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    }
});

export default upload;
