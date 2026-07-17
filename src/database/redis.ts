import Redis from "ioredis";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true
});

redis.on("error", (error) => {
  logger.error("Redis connection error", error);
});

export async function connectRedis() {
  if (redis.status === "ready") {
    return;
  }

  await redis.connect();
  logger.info("Redis connected");
}
