import { Schema, Types, model } from "mongoose";

export interface PasswordResetTokenDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const passwordResetTokenSchema = new Schema<PasswordResetTokenDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    token: { type: String, required: true, unique: true, index: true },
    expiresAt: { type: Date, required: true, index: true, expires: 0 }
  },
  { timestamps: true }
);

export const PasswordResetTokenModel = model<PasswordResetTokenDocument>(
  "PasswordResetToken",
  passwordResetTokenSchema
);
