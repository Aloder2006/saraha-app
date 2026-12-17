import { Router } from "express";
import * as messageController from "./controller/message.controller.js";
import { isAuthenticated } from "../auth/middleware/auth.middleware.js";

const messageRouter = Router();

messageRouter.post("/", isAuthenticated, messageController.sendMessage);
messageRouter.get("/", isAuthenticated, messageController.getReceivedMessages);
messageRouter.get("/:messageId", isAuthenticated, messageController.getMessage);

export default messageRouter;
