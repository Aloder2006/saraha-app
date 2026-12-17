import { AppError } from "../../common/error/error.js";


export const expiredOTP = new AppError("OTP is Expired", 404);

export const invalidOTP = new AppError("OTP is Invalid", 400);

export const invalidPassword = new AppError("Invalid Password", 403);

export const notAuthenticated = new AppError("You Are Not Authenticated", 401);

export const invalidToken = new AppError("Invalid Token", 403);

export const twoFactorAlreadyEnabled = new AppError("Two Step Verification Is Already Enabled", 409);

export const twoFactorNotEnabled = new AppError("Two Step Verification Is Not Enabled", 400);

export function accountLocked(minutes) {
    return new AppError(`Account Is Locked, Try Again After ${minutes} Minute(s)`, 423);
}
