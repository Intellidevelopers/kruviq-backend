import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(7000),
  API_BASE_URL: z.string().url().default("http://localhost:7000"),
  CLIENT_ORIGINS: z.string().default("http://localhost:8080,https://kruviq.vercel.app"),
  API_HOSTS: z.string().default("localhost,127.0.0.1,kruviq.vercel.app"),
  STORE_ROOT_DOMAIN: z.string().default("kruviq.vercel.app"),
  MONGODB_URI: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(24),
  JWT_REFRESH_SECRET: z.string().min(24),
  ACCESS_TOKEN_TTL: z.string().default("15m"),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().default(30),
  COOKIE_DOMAIN: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default("kruviq <no-reply@kruviq.com>"),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().default(250)
});

export const env = envSchema.parse(process.env);
export const isProduction = env.NODE_ENV === "production";
export const clientOrigins = env.CLIENT_ORIGINS.split(",").map((origin) => origin.trim());
export const apiHosts = env.API_HOSTS.split(",").map((host) => host.trim().toLowerCase());
