import { Queue, Worker } from "bullmq";
import { redis } from "../database/redis";
import { logger } from "../utils/logger";

export const emailQueue = new Queue("emails", { connection: redis });
export const analyticsQueue = new Queue("analytics", { connection: redis });
export const notificationQueue = new Queue("notifications", { connection: redis });
export const reportQueue = new Queue("reports", { connection: redis });

export function registerWorkers() {
  new Worker("emails", async (job) => {
    logger.info("Processing email job", { jobId: job.id, name: job.name });
  }, { connection: redis });
  new Worker("analytics", async (job) => {
    logger.info("Processing analytics job", { jobId: job.id, name: job.name });
  }, { connection: redis });
  new Worker("notifications", async (job) => {
    logger.info("Processing notification job", { jobId: job.id, name: job.name });
  }, { connection: redis });
  new Worker("reports", async (job) => {
    logger.info("Processing report job", { jobId: job.id, name: job.name });
  }, { connection: redis });
}
