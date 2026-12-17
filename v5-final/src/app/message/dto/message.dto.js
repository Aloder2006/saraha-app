import { z } from "zod";

export const sendMessageDTO = z
    .object({
        content: z.string().min(1).max(200).trim(),
        receiverId: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/)
            .optional(),
        receiverEmail: z.email().toLowerCase().trim().optional(),
    })
    .refine((data) => data.receiverId || data.receiverEmail, {
        message: "receiverId or receiverEmail is required",
        path: ["receiverId"],
    });
