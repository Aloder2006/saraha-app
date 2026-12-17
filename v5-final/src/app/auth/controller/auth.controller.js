import * as authService from "../service/auth.service.js";
import { toMs } from "../../../common/utils/time.js";
import { validateBody } from "../../../common/validation/validation.js";
import {
    loginDTO,
    registerDTO,
    sendOtpDTO,
    verifyAccountDTO,
    resetPasswordDTO,
    confirmTwoFactorDTO,
    loginTwoFactorDTO,
} from "../dto/auth.dto.js";

export async function register(req, res, next) {
    try {
        // add layer of validation
        const data = validateBody(registerDTO, req.body);
        const createdUser = await authService.register(data);
        res.status(201).json({
            message: "User registered successfully",
            status: "success",
            data: createdUser,
        });
    } catch (error) {
        next(error);
    }
}

export async function verifyAccount(req, res, next) {
    try {
        const data = validateBody(verifyAccountDTO, req.body);
        const { email, code } = data;
        const updatedUser = await authService.verifyAccount(email, code);
        res.status(200).json({
            message: "User verified successfully",
            status: "success",
            data: updatedUser,
        });
    } catch (error) {
        next(error);
    }
}

export async function login(req, res, next) {
    try {
        const data = validateBody(loginDTO, req.body);
        const { email, password } = data;
        const result = await authService.login(email, password);

        if (result.requiresTwoFactor === true) {
            return res.status(200).json({
                message: "Verification code sent to your email",
                success: true,
                data: {
                    requiresTwoFactor: true,
                    email: result.email,
                },
            });
        }

        res.cookie("access_token", result.token, {
            httpOnly: true,
            maxAge: toMs(1, "hours"),
        });
        res.status(200).json({
            message: "User logged in successfully",
            success: true,
            data: {
                requiresTwoFactor: false,
                token: result.token,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function verifyLoginTwoFactor(req, res, next) {
    try {
        const data = validateBody(loginTwoFactorDTO, req.body);
        const { email, code } = data;
        const token = await authService.verifyLoginTwoFactor(email, code);

        res.cookie("access_token", token, {
            httpOnly: true,
            maxAge: toMs(1, "hours"),
        });
        res.status(200).json({
            message: "User logged in successfully",
            success: true,
            data: {
                token: token,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function enableTwoFactor(req, res, next) {
    try {
        await authService.enableTwoFactor(req.user);
        res.status(200).json({
            message: "Verification code sent to your email",
            success: true,
        });
    } catch (error) {
        next(error);
    }
}

export async function confirmTwoFactor(req, res, next) {
    try {
        const data = validateBody(confirmTwoFactorDTO, req.body);
        await authService.confirmTwoFactor(req.user, data.code);
        res.status(200).json({
            message: "Two step verification enabled successfully",
            success: true,
        });
    } catch (error) {
        next(error);
    }
}

export async function disableTwoFactor(req, res, next) {
    try {
        await authService.disableTwoFactor(req.user);
        res.status(200).json({
            message: "Two step verification disabled successfully",
            success: true,
        });
    } catch (error) {
        next(error);
    }
}

export async function sendOtp(req, res, next) {
    try {
        const data = validateBody(sendOtpDTO, req.body);
        const { email } = data;
        await authService.sendOtp(email);
        res.status(200).json({
            message: "OTP sent successfully",
            status: "success",
        });
    } catch (error) {
        next(error);
    }
}

export async function resetPassword(req, res, next) {
    try {
        const data = validateBody(resetPasswordDTO, req.body);
        const { email, code, newPassword } = data;
        await authService.resetPassword(email, code, newPassword);
        res.sendStatus(204);
    } catch (error) {
        next(error);
    }
}

export async function loginWithGoogle(req, res, next) {
    try {
        const {idToken} = req.body;
        const token = await authService.loginWithGoogle(idToken);

        res.cookie("access_token", token, {
            httpOnly: true,
            maxAge: toMs(1, "hours"),
        });
        res.status(200).json({
            message: "User logged in successfully",
            success: true,
        });
        
    } catch (error) {
        next(error);
    }
}
