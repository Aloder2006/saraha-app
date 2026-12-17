import { Router } from "express";
import * as authController from "./controller/auth.controller.js";
import { isAuthenticated } from "./middleware/auth.middleware.js";
const authRouter = Router();

authRouter.post("/register", authController.register);
authRouter.patch("/verify-account", authController.verifyAccount);
authRouter.post("/login", authController.login);
authRouter.post("/login/verify-2fa", authController.verifyLoginTwoFactor);
authRouter.post("/send-otp", authController.sendOtp);
authRouter.patch("/reset-password", authController.resetPassword);
authRouter.post("/login-with-google", authController.loginWithGoogle);
authRouter.post("/2fa/enable", isAuthenticated, authController.enableTwoFactor);
authRouter.post("/2fa/confirm", isAuthenticated, authController.confirmTwoFactor);
authRouter.delete("/2fa", isAuthenticated, authController.disableTwoFactor);

export default authRouter;
