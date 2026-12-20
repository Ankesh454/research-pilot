import { Router } from "express";

import {
    createConversation,
    getConversations,
    getMessages,
    deleteConversation
} from "../controllers/conversation.controller.js";

import { authenticate } from
    "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.post(
    "/",
    createConversation
);

router.get(
    "/",
    getConversations
);

router.get(
    "/:id/messages",
    getMessages
);

router.delete(
    "/:id",
    deleteConversation
);

export default router;