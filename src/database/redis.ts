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
  // Don't call connect() if already connecting, connected, or reconnecting
  const activeStatuses = ["connecting", "connect", "ready", "reconnecting"];
  if (activeStatuses.includes(redis.status)) {
    return;
  }

  try {
    await redis.connect();
    logger.info("Redis connected");
  } catch (error) {
    logger.error("Failed to connect to Redis", error);
    // Don't crash the server if Redis is down
  }
}
