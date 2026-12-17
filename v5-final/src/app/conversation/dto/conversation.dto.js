import { z } from "zod";

export const sendConversationMessageDTO = z.object({
    content: z.string().min(1).max(200).trim(),
});
