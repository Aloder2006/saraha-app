import { AppError } from "../../common/error/error.js";

export const conversationNotExist = new AppError("Conversation Not Exist", 404);

export const notYourConversation = new AppError("You Are Not Allowed To Access This Conversation", 403);
