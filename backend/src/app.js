import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import documentRoutes from "./routes/document.routes.js";
import { env } from "./config/env.js";

import authRoutes from "./routes/auth.routes.js";
import chatRoutes from "./routes/chat.routes.js";

import ApiError from "./utils/ApiError.js";

import { errorHandler } from "./middlewares/error.middleware.js";

import { csrfProtection } from "./middlewares/csrf.middleware.js";
import conversationRoutes from "./routes/conversation.routes.js";

const app = express();


app.use(helmet());

app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true
}));

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "1mb"
}));

app.use(cookieParser());

app.use(morgan("dev"));

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to ResearchAI Backend"
    });

});


app.get("/api/health", (req, res) => {

    res.status(200).json({
        success: true,
        status: "healthy",
        service: "ResearchAI Backend",
        timestamp: new Date().toISOString()
    });

});


app.use("/api", csrfProtection);
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/conversations", conversationRoutes);

app.use((req, res, next) => {

    next(new ApiError(404, "Route not found"));

});

app.use(errorHandler);

export default app;
