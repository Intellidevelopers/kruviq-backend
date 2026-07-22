import bcrypt from "bcrypt";
import crypto from "crypto";
import { Types } from "mongoose";
import { AppError } from "../../../common/errors/app-error";
import { isProduction, env } from "../../../config/env";
import { rolePermissions, Roles } from "../../../constants/roles";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../../utils/tokens";
import { UserModel } from "../../users/models/user.model";
import { StoreModel } from "../../stores/models/store.model";
import { OtpModel } from "../models/otp.model";
import { PasswordResetTokenModel } from "../models/password-reset-token.model";
import { sendEmail } from "../../../services/email.service";
import { emailTemplates } from "../../../services/email-templates";

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export class AuthService {
  async signup(input: { name: string; email: string; password: string; phone?: string }) {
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
    await OtpModel.create({
      userId: user._id,
      type: "email_verify",
      code: otp,
      expiresAt: new Date(Date.now() + 60 * 15 * 1000) // 15 minutes
    });
    
    // Send verification email
    try {
      await sendEmail(
        user.email, 
        "Verify Your Email - Kruviq", 
        emailTemplates.sendOtp(user.name, otp)
      );
    } catch (err) {
      console.warn("Failed to send verification email:", err);
    }
    
    // Send account created email
    try {
      await sendEmail(
        user.email,
        "Welcome to Kruviq!",
        emailTemplates.accountCreated(user.name)
      );
    } catch (err) {
      console.warn("Failed to send account created email:", err);
    }

    return { message: "Signup successful. Please verify your email to continue." };
  }

  async login(input: { email: string; password: string }, meta: { userAgent?: string; ip?: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }
    
    // Send login notification email
    try {
      const loginTime = new Date().toLocaleString();
      await sendEmail(
        user.email,
        "New Login to Your Kruviq Account",
        emailTemplates.loginNotification(user.name, loginTime)
      );
    } catch (err) {
      console.warn("Failed to send login notification email:", err);
    }
    
    const tokens = await this.issueTokens(String(user._id), user.role, meta);
    
    // Return user without passwordHash
    const userWithoutPassword = user.toObject();
    delete (userWithoutPassword as any).passwordHash;
    
    return { ...tokens, user: userWithoutPassword };
  }

  async refresh(refreshToken: string | undefined, meta: { userAgent?: string; ip?: string }) {
    if (!refreshToken) {
      throw new AppError(401, "UNAUTHORIZED", "Refresh token is required");
    }
    const payload = verifyRefreshToken(refreshToken);
    const user = await UserModel.findById(payload.sub);
    if (!user) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid");
    }
    // Ensure sessions array exists
    if (!user.sessions) {
      user.sessions = [];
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

  async verifyEmail(input: { email: string; otp: string }, meta: { userAgent?: string; ip?: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    if (user.emailVerifiedAt) {
      throw new AppError(400, "EMAIL_ALREADY_VERIFIED", "Email already verified");
    }

    const otpDoc = await OtpModel.findOne({
      userId: user._id,
      type: "email_verify",
      code: input.otp,
      expiresAt: { $gt: new Date() }
    });
    if (!otpDoc) {
      throw new AppError(400, "INVALID_OTP", "Invalid or expired OTP");
    }

    user.emailVerifiedAt = new Date();
    await user.save();
    await OtpModel.deleteOne({ _id: otpDoc._id });

    const tokens = await this.issueTokens(String(user._id), user.role, meta);

    // Return user without passwordHash
    const userWithoutPassword = user.toObject();
    delete (userWithoutPassword as any).passwordHash;

    return { ...tokens, user: userWithoutPassword };
  }

  async resendOtp(input: { email: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    if (user.emailVerifiedAt) {
      throw new AppError(400, "EMAIL_ALREADY_VERIFIED", "Email already verified");
    }

    // Delete any existing OTPs first
    await OtpModel.deleteMany({ userId: user._id, type: "email_verify" });
    
    const otp = crypto.randomInt(100000, 999999).toString();
    await OtpModel.create({
      userId: user._id,
      type: "email_verify",
      code: otp,
      expiresAt: new Date(Date.now() + 60 * 15 * 1000) // 15 minutes
    });
    
    // Send resend verification email
    try {
      await sendEmail(
        user.email, 
        "Verify Your Email - Kruviq", 
        emailTemplates.sendOtp(user.name, otp)
      );
    } catch (err) {
      console.warn("Failed to send resend verification email:", err);
    }

    return { message: "OTP resent successfully" };
  }

  async forgotPassword(input: { email: string }) {
    const user = await UserModel.findOne({ email: input.email.toLowerCase() });
    if (!user) {
      // Don't reveal whether the user exists or not for security
      return { message: "If the email exists, a reset link has been sent" };
    }

    // Delete any existing tokens first
    await PasswordResetTokenModel.deleteMany({ userId: user._id });

    const token = crypto.randomBytes(32).toString("hex");
    await PasswordResetTokenModel.create({
      userId: user._id,
      token,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    });
    console.log(`[EMAIL] Sending password reset email to ${user.email} with token: ${token}`);

    return { message: "If the email exists, a reset link has been sent" };
  }

  async resetPassword(input: { token: string; password: string }) {
    const tokenDoc = await PasswordResetTokenModel.findOne({
      token: input.token,
      expiresAt: { $gt: new Date() }
    });

    if (!tokenDoc) {
      throw new AppError(400, "INVALID_TOKEN", "Invalid or expired token");
    }

    const user = await UserModel.findById(tokenDoc.userId);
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
    await PasswordResetTokenModel.deleteOne({ _id: tokenDoc._id });

    return { message: "Password reset successfully" };
  }

  private async issueTokens(userId: string, role: string, meta: { userAgent?: string; ip?: string }) {
    const sessionId = new Types.ObjectId().toString();
    const permissions = rolePermissions[role] ?? [];
    
    // Fetch user's store to include storeId in access token
    const store = await StoreModel.findOne({ ownerId: userId }).sort({ createdAt: -1 }).select("_id").lean();
    const storeId = store ? String(store._id) : undefined;
    
    const accessToken = signAccessToken({ sub: userId, role: role as never, permissions, sessionId, storeId });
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

    const cookieOptions: any = {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      expires: expiresAt
    };
    
    // Only include domain if:
    // 1. env.COOKIE_DOMAIN is defined
    // 2. It's a single, valid domain string (no commas, no whitespace)
    // 3. It's not "localhost" (in production)
    const validCookieDomain = env.COOKIE_DOMAIN?.trim();
    if (
      validCookieDomain && 
      !validCookieDomain.includes(",") && // No comma-separated lists!
      !(isProduction && validCookieDomain === "localhost")
    ) {
      cookieOptions.domain = validCookieDomain;
    }

    return {
      accessToken,
      refreshToken,
      cookieOptions
    };
  }
}
