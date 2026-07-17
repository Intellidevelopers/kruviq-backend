import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { clientOrigins, env } from "../config/env";

export const securityMiddleware = [
  helmet(),
  cors({ origin: clientOrigins, credentials: true }),
  compression(),
  cookieParser(),
  mongoSanitize(),
  rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false
  })
];
