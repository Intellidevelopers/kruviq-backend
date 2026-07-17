import { createApp } from "./app/app";
import { env } from "./config/env";
import { connectMongo, disconnectMongo } from "./database/mongoose";
import { connectRedis, redis } from "./database/redis";
import { registerWorkers } from "./jobs/queues";
import { logger } from "./utils/logger";

async function bootstrap() {
  await connectMongo();
  await connectRedis();
  registerWorkers();
  const app = createApp();
  const server = app.listen(env.PORT, () => logger.info(`kruviq API listening on port ${env.PORT}`));

  const shutdown = async () => {
    logger.info("Shutting down API");
    server.close(async () => {
      await redis.quit();
      await disconnectMongo();
      process.exit(0);
    });
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

bootstrap().catch((error) => {
  logger.error("Failed to bootstrap API", error);
  process.exit(1);
});
