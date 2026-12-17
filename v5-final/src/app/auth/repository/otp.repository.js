import { OTP } from "../model/otp.model.js";

export async function createOTP(otpData) {
    return await OTP.create(otpData);
}

export async function getOtpByEmail(email) {
    return await OTP.findOne({
        email: email,
        purpose: { $in: ["verify-account", "reset-password"] },
    }).sort({ createdAt: -1 });
}

export async function getOtpByEmailAndPurpose(email, purpose) {
    return await OTP.findOne({ email: email, purpose: purpose }).sort({ createdAt: -1 });
}

export async function deleteOTPByEmail(email) {
    await OTP.deleteMany({ email: email });
}

export async function deleteOTPByEmailAndPurpose(email, purpose) {
    await OTP.deleteMany({ email: email, purpose: purpose });
}
