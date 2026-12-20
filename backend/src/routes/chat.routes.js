import { Router } from "express";

import {
    chat
} from "../controllers/chat.controller.js";

import ApiError from "../utils/ApiError.js";
import { validateChat } from "../validators/chat.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
    "/",
    authenticate,
    (req, res, next) => {
        const result = validateChat(req.body);
        if (result.errors.length) return next(new ApiError(422, "Validation failed", result.errors));
        req.body = result.value;
        next();
    },
    chat
);

export default router;
