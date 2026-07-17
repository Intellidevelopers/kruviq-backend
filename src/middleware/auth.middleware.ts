import { NextFunction, Request, Response } from "express";
import { AppError } from "../common/errors/app-error";
import { verifyAccessToken } from "../utils/tokens";

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const bearerToken = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  const cookieToken = req.cookies?.accessToken;
  const token = bearerToken ?? cookieToken;

  if (!token) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  try {
    const payload = verifyAccessToken(token);
    req.actor = {
      id: payload.sub,
      role: payload.role,
      storeId: payload.storeId,
      permissions: payload.permissions,
      sessionId: payload.sessionId
    };
    next();
  } catch (error: any) {
    if (error.name === "JsonWebTokenError") {
      throw new AppError(401, "INVALID_TOKEN", "Invalid or malformed token");
    } else if (error.name === "TokenExpiredError") {
      throw new AppError(401, "TOKEN_EXPIRED", "Token has expired");
    } else {
      throw new AppError(401, "UNAUTHORIZED", "Authentication failed");
    }
  }
}

export function authorize(...permissions: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.actor) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication required");
    }
    const hasPermission = permissions.every((permission) => req.actor?.permissions.includes(permission));
    if (!hasPermission) {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions");
    }
    next();
  };
}
