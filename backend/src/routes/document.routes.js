
import { Router } from "express";

import { authenticate } from "../middlewares/auth.middleware.js";

import upload from "../middlewares/upload.middleware.js";

import {
    uploadDocument,
    getDocuments,
    deleteDocument
} from "../controllers/document.controller.js";

const router = Router();

router.post(
    "/upload",
    authenticate,
    upload.single("pdf"),
    uploadDocument
);

router.get(
    "/",
    authenticate,
    getDocuments
);

router.delete(
    "/:id",
    authenticate,
    deleteDocument
);

export default router;
