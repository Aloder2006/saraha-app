import { Router } from "express";
import * as revealController from "./controller/reveal.controller.js";
import { isAuthenticated } from "../auth/middleware/auth.middleware.js";

const revealRouter = Router();

revealRouter.get("/", isAuthenticated, revealController.getMyRevealRequests);
revealRouter.post("/:messageId", isAuthenticated, revealController.requestSenderIdentity);
revealRouter.patch("/:requestId", isAuthenticated, revealController.respondToRevealRequest);

export default revealRouter;
