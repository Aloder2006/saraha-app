import * as authRepository from "../repository/auth.repository.js";
import * as otpRepository from "../repository/otp.repository.js";
import * as userRepository from "../../user/repository/user.repository.js";
import * as authErrors from "../errors.js";
import * as userErrors from "../../user/errors.js";
import { generateToken } from "../utils/token.js";
import { hashPassword, comparePassword } from "../utils/hash.js";
import { toMs } from "../../../common/utils/time.js";
import { sendEmail } from "../../../common/email/nodemailer.js";
import { generateOTPcode } from "../../../common/utils/otp.js";
import { OAuth2Client } from "google-auth-library";
import { verifyGoogleToken } from "../../../common/utils/google.auth.js";
import { name } from "nodemailer/lib/package-info.js";

const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCK_TIME = toMs(5, "minutes");

export async function register(userData) {
    //1. check user exist
    const userExist = await authRepository.checkUserExistByEmail(
        userData.email,
    );
    //2. if yes, throw error
    if (userExist) throw userErrors.userAlreadyExist;
    //3. prepare data [hash-password]
    userData.password = await hashPassword(userData.password);
    //4. save user into DB
    const createdUser = await authRepository.createUser(userData);
    //5. generate and save OTP
    const otp = generateOTPcode();
    await otpRepository.createOTP({
        code: otp,
        email: userData.email,
        expireAt: new Date(Date.now() + toMs(10, "minutes")),
    });
    //6. send OTP into mail
    await sendEmail(
        userData.email,
        "OTP Verification",
        `
        <h3>Your Verification Code</h3>
        <h1 style="color: #007bff; letter-spacing: 4px;">${otp}</h1>
        <p>This code is valid for 10 minutes.</p>
        `,
    );

    return createdUser;
}

export async function verifyAccount(email, code) {
    //1. check user existence
    const user = await authRepository.checkUserExistByEmail(email);
    //1.1 if not exist >> error "User Not Found"
    if (!user) throw userErrors.userNotExist;
    //1.2 if isVerified = true >> error "Already Verified"
    if (user.isVerified === true) throw userErrors.userAlreadyVerified;
    //2. check OTP validation
    const otp = await otpRepository.getOtpByEmail(email); //{} | null
    //2.1 not exist into DB >> error >> "OTP is Expired" >> resend OTP
    if (!otp) throw authErrors.expiredOTP;
    //2.2 otp stored into DB >> code not equal code stored >> "OTP is Invalid"
    if (otp.code !== code) throw authErrors.invalidOTP;
    //3. Switch your isVerified to true [update user]
    const updatedUser = await userRepository.updateUserByEmail(email, {
        isVerified: true,
    });
    //4. delete otp from DB
    await otpRepository.deleteOTPByEmail(email);

    return updatedUser;
}

export async function login(email, password) {
    let user = await authRepository.checkUserExistByEmail(email);
    if (!user) throw userErrors.userNotExist;
    if (user.isVerified === false) throw userErrors.userNotVerified;

    if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
        const minutes = Math.ceil(
            (user.lockUntil.getTime() - Date.now()) / toMs(1, "minutes"),
        );
        throw authErrors.accountLocked(minutes);
    }

    if (user.lockUntil) {
        user = await userRepository.updateUserByEmail(email, {
            failedLoginAttempts: 0,
            lockUntil: null,
        });
    }

    if (!user.password) throw authErrors.invalidPassword;

    const match = await comparePassword(password, user.password);
    if (!match) {
        const attempts = (user.failedLoginAttempts || 0) + 1;
        if (attempts >= MAX_LOGIN_ATTEMPTS) {
            await userRepository.updateUserByEmail(email, {
                failedLoginAttempts: attempts,
                lockUntil: new Date(Date.now() + LOGIN_LOCK_TIME),
            });
            throw authErrors.accountLocked(5);
        }
        await userRepository.updateUserByEmail(email, {
            failedLoginAttempts: attempts,
        });
        throw authErrors.invalidPassword;
    }

    if (user.failedLoginAttempts > 0 || user.lockUntil) {
        user = await userRepository.updateUserByEmail(email, {
            failedLoginAttempts: 0,
            lockUntil: null,
        });
    }

    if (user.twoFactorEnabled === true) {
        await sendCodeByPurpose(
            user.email,
            "2fa-login",
            "Login Verification Code",
            "Your Login Verification Code",
        );
        return { requiresTwoFactor: true, email: user.email };
    }

    return {
        requiresTwoFactor: false,
        token: generateToken({
            id: user._id,
            email: user.email,
            name: user.name,
        }),
    };
}

export async function sendOtp(email) {
    //1. chech user exist
    const user = await authRepository.checkUserExistByEmail(email);
    if (!user) throw userErrors.userNotExist;
    //2. delete all old OTPs
    await otpRepository.deleteOTPByEmail(email);
    //3. generate new OTP
    const otp = generateOTPcode();
    //4. save OTP in DB
    await otpRepository.createOTP({
        code: otp,
        email: email,
        expireAt: new Date(Date.now() + toMs(10, "minutes")),
    });
    //5. send OTP in mail
    await sendEmail(
        email,
        "New OTP",
        `
        <h3>Your New OTP Code</h3>
        <h1 style="color: #007bff; letter-spacing: 4px;">${otp}</h1>
        <p>This code is valid for 10 minutes.</p>
        `,
    );
}

export async function resetPassword(email, code, newPassword) {
    //1. verfiy OTP
    const otp = await otpRepository.getOtpByEmail(email);
    if (!otp) throw authErrors.expiredOTP;
    if (otp.code !== code) throw authErrors.invalidOTP;
    //2. hash new password
    const hashedPassword = await hashPassword(newPassword);
    //2. update user password
    await userRepository.updateUserByEmail(email, { password: hashedPassword });
    //3. delete otp
    await otpRepository.deleteOTPByEmail(email);
}

export async function loginWithGoogle(idToken) {
    //1. verify idToken
    const payload = await verifyGoogleToken(idToken);
    //2. check user exist 
    const user = await authRepository.checkUserExistByEmail(payload.email);
    //3. if user exist 
    if(user) {
        return generateToken({
            id: user._id,
            email: user.email
        });
    }
    //4. create new account
    const createdUser = await authRepository.createUser({
        name: payload.name,
        email: payload.email,
        provider: "google",
        isVerified: true 
    });
    return generateToken({
        id: createdUser._id,
        email: createdUser.email
    })

}

async function sendCodeByPurpose(email, purpose, subject, title) {
    await otpRepository.deleteOTPByEmailAndPurpose(email, purpose);
    const otp = generateOTPcode();
    await otpRepository.createOTP({
        code: otp,
        email: email,
        purpose: purpose,
        expireAt: new Date(Date.now() + toMs(10, "minutes")),
    });
    await sendEmail(
        email,
        subject,
        `
        <h3>${title}</h3>
        <h1 style="color: #007bff; letter-spacing: 4px;">${otp}</h1>
        <p>This code is valid for 10 minutes.</p>
        `,
    );
}

export async function enableTwoFactor(user) {
    if (user.twoFactorEnabled === true) throw authErrors.twoFactorAlreadyEnabled;
    await sendCodeByPurpose(
        user.email,
        "2fa-enable",
        "Two Step Verification Code",
        "Your Two Step Verification Code",
    );
}

export async function confirmTwoFactor(user, code) {
    if (user.twoFactorEnabled === true) throw authErrors.twoFactorAlreadyEnabled;

    const otp = await otpRepository.getOtpByEmailAndPurpose(
        user.email,
        "2fa-enable",
    );
    if (!otp) throw authErrors.expiredOTP;
    if (otp.code !== code) throw authErrors.invalidOTP;

    await userRepository.updateUserByEmail(user.email, {
        twoFactorEnabled: true,
    });
    await otpRepository.deleteOTPByEmailAndPurpose(user.email, "2fa-enable");
}

export async function disableTwoFactor(user) {
    if (user.twoFactorEnabled === false) throw authErrors.twoFactorNotEnabled;

    await userRepository.updateUserByEmail(user.email, {
        twoFactorEnabled: false,
    });
    await otpRepository.deleteOTPByEmailAndPurpose(user.email, "2fa-login");
}

export async function verifyLoginTwoFactor(email, code) {
    const user = await authRepository.checkUserExistByEmail(email);
    if (!user) throw userErrors.userNotExist;
    if (user.isVerified === false) throw userErrors.userNotVerified;
    if (user.twoFactorEnabled === false) throw authErrors.twoFactorNotEnabled;

    const otp = await otpRepository.getOtpByEmailAndPurpose(email, "2fa-login");
    if (!otp) throw authErrors.expiredOTP;
    if (otp.code !== code) throw authErrors.invalidOTP;

    await otpRepository.deleteOTPByEmailAndPurpose(email, "2fa-login");

    return generateToken({
        id: user._id,
        email: user.email,
        name: user.name,
    });
}
