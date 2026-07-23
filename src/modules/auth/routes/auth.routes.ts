import { Router } from "express";
import { authenticate } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../common/utils/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { AuthController } from "../controllers/auth.controller";
import { loginSchema, signupSchema, verifyEmailSchema, resendOtpSchema, forgotPasswordSchema, resetPasswordSchema } from "../validators/auth.validators";

const controller = new AuthController();
export const authRouter = Router();

authRouter.post("/signup", validate(signupSchema), asyncHandler(controller.signup));
authRouter.post("/login", validate(loginSchema), asyncHandler(controller.login));
authRouter.post("/refresh", asyncHandler(controller.refresh));
authRouter.post("/logout", authenticate, asyncHandler(controller.logout));
authRouter.post("/verify-email", validate(verifyEmailSchema), asyncHandler(controller.verifyEmail));
authRouter.post("/resend-otp", validate(resendOtpSchema), asyncHandler(controller.resendOtp));
authRouter.post("/forgot-password", validate(forgotPasswordSchema), asyncHandler(controller.forgotPassword));
authRouter.post("/reset-password", validate(resetPasswordSchema), asyncHandler(controller.resetPassword));
