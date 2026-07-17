import mongoose from "mongoose";
import { redis } from "../../../database/redis";

export class HealthRepository {
  api() {
    return { healthy: true, status: "ok", checkedAt: new Date(), uptime: process.uptime() };
  }

  database() {
    const healthy = mongoose.connection.readyState === 1;
    return { healthy, status: healthy ? "connected" : "unavailable", readyState: mongoose.connection.readyState, checkedAt: new Date() };
  }

  async redis() {
    const pong = await redis.ping();
    return { healthy: pong === "PONG", status: pong, checkedAt: new Date() };
  }
}
