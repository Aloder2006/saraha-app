import { z } from "zod";

export const respondRevealDTO = z.object({
    action: z.enum(["accept", "reject"]),
});

export const listRevealDTO = z.object({
    status: z.enum(["pending", "accepted", "rejected"]).optional(),
});
