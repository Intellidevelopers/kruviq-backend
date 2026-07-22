import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { AuthService } from "../services/auth.service";

const authService = new AuthService();

function meta(req: Request) {
  return { userAgent: req.headers["user-agent"], ip: req.ip };
}

export class AuthController {
  signup = async (req: Request, res: Response) => {
    const result = await authService.signup(req.body);
    return successResponse(res, null, result.message, 201);
  };

  login = async (req: Request, res: Response) => {
    const result = await authService.login(req.body, meta(req));
    res.cookie("refreshToken", result.refreshToken, result.cookieOptions);
    res.cookie("accessToken", result.accessToken, { ...result.cookieOptions, expires: undefined });
    return successResponse(res, { accessToken: result.accessToken, user: result.user }, "Login successful");
  };

  refresh = async (req: Request, res: Response) => {
    const result = await authService.refresh(req.cookies.refreshToken, meta(req));
    res.cookie("refreshToken", result.refreshToken, result.cookieOptions);
    res.cookie("accessToken", result.accessToken, { ...result.cookieOptions, expires: undefined });
    return successResponse(res, { accessToken: result.accessToken }, "Token refreshed");
  };

  logout = async (req: Request, res: Response) => {
    if (req.actor?.id && req.actor.sessionId) {
      await authService.logout(req.actor.id, req.actor.sessionId);
    }
    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");
    return successResponse(res, null, "Logged out");
  };

  verifyEmail = async (req: Request, res: Response) => {
    const result = await authService.verifyEmail(req.body, meta(req));
    res.cookie("refreshToken", result.refreshToken, result.cookieOptions);
    res.cookie("accessToken", result.accessToken, { ...result.cookieOptions, expires: undefined });
    return successResponse(res, { accessToken: result.accessToken, user: result.user }, "Email verified successfully");
  };

  resendOtp = async (req: Request, res: Response) => {
    const result = await authService.resendOtp(req.body);
    return successResponse(res, null, result.message);
  };

  forgotPassword = async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body);
    return successResponse(res, null, result.message);
  };

  resetPassword = async (req: Request, res: Response) => {
    const result = await authService.resetPassword(req.body);
    return successResponse(res, null, result.message);
  };
}
