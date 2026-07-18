import { logger } from "../utils/logger";

// Simple no-op queue interface to replace BullMQ
class NoopQueue {
  constructor(public name: string) {}

  async add(name: string, data: any) {
    logger.info(`Queue '${this.name}' received job '${name}'`, { data });
    // Just log for now, no processing
    return { id: Date.now().toString() };
  }
}

export const emailQueue = new NoopQueue("emails");
export const analyticsQueue = new NoopQueue("analytics");
export const notificationQueue = new NoopQueue("notifications");
export const reportQueue = new NoopQueue("reports");

export function registerWorkers() {
  logger.info("Workers registered (noop)");
}
