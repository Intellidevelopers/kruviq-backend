import { Schema, Types, model } from "mongoose";

export interface OtpDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  type: "email_verify";
  code: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const otpSchema = new Schema<OtpDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["email_verify"], default: "email_verify", required: true },
    code: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true, expires: 0 }
  },
  { timestamps: true }
);

export const OtpModel = model<OtpDocument>("Otp", otpSchema);
