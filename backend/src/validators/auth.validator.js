import { z } from "zod";

const emailSchema = z.string()
    .trim()
    .toLowerCase()
    .email("Invalid email address")
    .max(254);


const passwordSchema = z.string()
    .min(15, "Password must contain at least 15 characters")
    .refine(
        (password) =>
            Buffer.byteLength(password, "utf8") <= 72,
        "Password must not exceed 72 bytes"
    );


export const registerSchema = z.object({

    name: z.string()
        .trim()
        .min(2, "Name is too short")
        .max(100),

    email: emailSchema,

    password: passwordSchema

}).strict();


export const loginSchema = z.object({

    email: emailSchema,

    password: z.string()
        .min(1, "Password is required")
        .refine(
            (password) =>
                Buffer.byteLength(password, "utf8") <= 72,
            "Password is too long"
        )

}).strict();

export const refreshSchema = z.object({

    refreshToken: z.string().regex(
        /^[a-f0-9]{128}$/,
        "Invalid refresh token format"
    )

}).strict();