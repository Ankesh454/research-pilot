import { z } from "zod";

export const chatSchema = z.object({
    question: z.string()
        .trim()
        .min(1, "Question cannot be empty")
        .max(2000, "Question is too long"),

    top_k: z.number()
        .int()
        .min(1)
        .max(20)
        .default(5)

}).strict();
