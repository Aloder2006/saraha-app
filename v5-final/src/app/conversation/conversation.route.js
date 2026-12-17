import { Router } from "express";
import * as conversationController from "./controller/conversation.controller.js";
import { isAuthenticated } from "../auth/middleware/auth.middleware.js";

const conversationRouter = Router();

conversationRouter.get("/", isAuthenticated, conversationController.getMyConversations);
conversationRouter.get("/:conversationId", isAuthenticated, conversationController.getConversation);
conversationRouter.post("/:conversationId/message", isAuthenticated, conversationController.sendMessage);

export default conversationRouter;
