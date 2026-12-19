import { Router } from "express";

import {
    chat
} from "../controllers/chat.controller.js";

import {
    validate
} from "../middlewares/validate.middleware.js";

import {
    chatSchema
} from "../validators/chat.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
    "/",
    authenticate,
    validate(chatSchema),
    chat
);

export default router;
