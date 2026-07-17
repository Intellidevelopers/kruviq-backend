import jwt, { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { ActorRole } from "../common/types/express";

export interface AccessTokenPayload {
  sub: string;
  role: ActorRole;
  permissions: string[];
  storeId?: string;
  sessionId: string;
}

export function signAccessToken(payload: AccessTokenPayload) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.ACCESS_TOKEN_TTL } as SignOptions);
}

export function signRefreshToken(payload: Pick<AccessTokenPayload, "sub" | "sessionId">) {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: `${env.REFRESH_TOKEN_TTL_DAYS}d` } as SignOptions);
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as Pick<AccessTokenPayload, "sub" | "sessionId">;
}
