import bcrypt from "bcrypt";
import crypto from "crypto";
import { Types } from "mongoose";
import { AppError } from "../../../common/errors/app-error";
import { isProduction, env } from "../../../config/env";
import { rolePermissions, Roles } from "../../../constants/roles";
import { redis } from "../../../database/redis";
import { emailQueue } from "../../../jobs/queues";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../../utils/tokens";
import { UserModel } from "../../users/models/user.model";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export class AuthService {
  async signup(input: { name: string; email: string; password: string; phone?: string }, meta: { userAgent?: string; ip?: string }) {
    const exists = await UserModel.exists({ email: input.email.toLowerCase() });
    if (exists) {
      throw new AppError(409, "EMAIL_EXISTS", "Email is already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await UserModel.create({
      name: input.name,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: Roles.BUSINESS_OWNER
    });

    const otp = crypto.randomInt(100000, 999999).toString();
    await redis.set(`otp:verify:${user._id}`, otp, "EX", 60 * 15);
    await emailQueue.add("verify-email", { to: user.email, otp });

    return this.issueTokens(String(user._id), user.role, meta);
  }

  async login(input: { email: string; password: string }, meta: { userAgent?: string; ip?: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }
    return this.issueTokens(String(user._id), user.role, meta);
  }

  async refresh(refreshToken: string, meta: { userAgent?: string; ip?: string }) {
    const payload = verifyRefreshToken(refreshToken);
    const user = await UserModel.findById(payload.sub);
    if (!user) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid");
    }
    const session = user.sessions.find((candidate) => String(candidate._id) === payload.sessionId);
    if (!session || session.revokedAt || session.refreshTokenHash !== hashToken(refreshToken)) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid");
    }
    session.revokedAt = new Date();
    await user.save();
    return this.issueTokens(String(user._id), user.role, meta);
  }

  async logout(userId: string, sessionId: string) {
    await UserModel.updateOne({ _id: userId, "sessions._id": sessionId }, { $set: { "sessions.$.revokedAt": new Date() } });
  }

  async verifyEmail(input: { email: string; otp: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    if (user.emailVerifiedAt) {
      throw new AppError(400, "EMAIL_ALREADY_VERIFIED", "Email already verified");
    }

    const storedOtp = await redis.get(`otp:verify:${user._id}`);
    if (!storedOtp || storedOtp !== input.otp) {
      throw new AppError(400, "INVALID_OTP", "Invalid or expired OTP");
    }

    user.emailVerifiedAt = new Date();
    await user.save();
    await redis.del(`otp:verify:${user._id}`);

    return { message: "Email verified successfully" };
  }

  async resendOtp(input: { email: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    if (user.emailVerifiedAt) {
      throw new AppError(400, "EMAIL_ALREADY_VERIFIED", "Email already verified");
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    await redis.set(`otp:verify:${user._id}`, otp, "EX", 60 * 15);
    await emailQueue.add("verify-email", { to: user.email, otp });

    return { message: "OTP resent successfully" };
  }

  async forgotPassword(input: { email: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      // Don't reveal whether the user exists or not for security
      return { message: "If the email exists, a reset link has been sent" };
    }

    const token = crypto.randomBytes(32).toString("hex");
    await redis.set(`reset:password:${user._id}`, token, "EX", 60 * 60); // 1 hour expiry
    await emailQueue.add("reset-password", { to: user.email, token });

    return { message: "If the email exists, a reset link has been sent" };
  }

  async resetPassword(input: { token: string; password: string }) {
    // Find the token in Redis by checking all keys (we'll need to iterate)
    const keys = await redis.keys("reset:password:*");
    let userId: string | null = null;
    for (const key of keys) {
      const storedToken = await redis.get(key);
      if (storedToken === input.token) {
        userId = key.split(":").pop()!;
        break;
      }
    }

    if (!userId) {
      throw new AppError(400, "INVALID_TOKEN", "Invalid or expired token");
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    user.passwordHash = passwordHash;
    // Revoke all existing sessions
    user.sessions.forEach(session => {
      session.revokedAt = new Date();
    });
    await user.save();
    await redis.del(`reset:password:${userId}`);

    return { message: "Password reset successfully" };
  }

  private async issueTokens(userId: string, role: string, meta: { userAgent?: string; ip?: string }) {
    const sessionId = new Types.ObjectId().toString();
    const permissions = rolePermissions[role] ?? [];
    const accessToken = signAccessToken({ sub: userId, role: role as never, permissions, sessionId });
    const refreshToken = signRefreshToken({ sub: userId, sessionId });
    const expiresAt = new Date(Date.now() + env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);

    await UserModel.updateOne(
      { _id: userId },
      {
        $push: {
          sessions: {
            _id: sessionId,
            refreshTokenHash: hashToken(refreshToken),
            userAgent: meta.userAgent,
            ip: meta.ip,
            expiresAt
          }
        }
      }
    );

    return {
      accessToken,
      refreshToken,
      cookieOptions: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        domain: env.COOKIE_DOMAIN,
        expires: expiresAt
      } as const
    };
  }
}
