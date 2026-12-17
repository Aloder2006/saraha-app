// schema
import { model, Schema } from "mongoose";

const otpSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      length: 6,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    purpose: {
      type: String,
      enum: ["verify-account", "reset-password", "2fa-enable", "2fa-login"],
      default: "verify-account",
      required: true,
    },
    expireAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  },
);

//model

export const OTP = model("OTP", otpSchema);
