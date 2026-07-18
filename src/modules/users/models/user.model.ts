import { Schema, Types, model } from "mongoose";
import { Roles } from "../../../constants/roles";

export interface UserDocument {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  passwordHash: string;
  role: string;
  emailVerifiedAt?: Date;
  sessions: Array<{ _id: Types.ObjectId; refreshTokenHash: string; userAgent?: string; ip?: string; expiresAt: Date; revokedAt?: Date }>;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema(
  {
    refreshTokenHash: { type: String, required: true },
    userAgent: String,
    ip: String,
    expiresAt: { type: Date, required: true },
    revokedAt: Date
  },
  { timestamps: true }
);

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, trim: true },
    avatar: String,
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: Object.values(Roles), default: Roles.BUSINESS_OWNER, index: true },
    emailVerifiedAt: Date,
    sessions: { type: [sessionSchema], default: [] }
  },
  { timestamps: true }
);

export const UserModel = model<UserDocument>("User", userSchema);
