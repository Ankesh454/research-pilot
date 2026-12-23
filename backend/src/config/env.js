import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({

    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(5001),

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    CLIENT_URL: z.string().url(),

    AI_SERVICE_URL: z.string().url(),

    AI_SERVICE_TIMEOUT: z.coerce.number()
        .int()
        .positive()
        .default(120000),

    CHAT_HISTORY_LIMIT: z.coerce.number()
        .int()
        .min(0)
        .max(20)
        .default(8),

    CHAT_HISTORY_MAX_CHARS: z.coerce.number()
        .int()
        .min(500)
        .max(20000)
        .default(6000),

    AI_SERVICE_API_KEY: z.string().min(1),
        
    MONGODB_URI: z.string()
        .min(1)
        .refine(
            (uri) => uri.startsWith("mongodb+srv://"),
            "Invalid MongoDB Atlas URI"
        ),

    DB_NAME: z.string()
        .min(1)
        .default("researchai"),

    JWT_ACCESS_SECRET: z.string().regex(/^[a-f0-9]{128}$/i),

    JWT_ACCESS_EXPIRY: z.literal("15m").default("15m"),

    JWT_ISSUER: z.string().min(1).default("researchai"),

    JWT_AUDIENCE: z.string().min(1).default("researchai-client"),
    
    REFRESH_TOKEN_EXPIRY_DAYS: z.coerce
    .number()
    .int()
    .min(1)
    .max(30)
    .default(7),

    AUTH_DIAGNOSTICS: z.enum(["true", "false"]).default("false").transform((value) => value === "true"),

});

const result = envSchema.safeParse(process.env);

if (!result.success) {

    console.error(
        "Invalid environment configuration:",
        result.error.issues
    );

    process.exit(1);
}


export const env = result.data;
