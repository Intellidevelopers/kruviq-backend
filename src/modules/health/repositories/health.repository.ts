import mongoose from "mongoose";

export class HealthRepository {
  api() {
    return { healthy: true, status: "ok", checkedAt: new Date(), uptime: process.uptime() };
  }

  database() {
    const healthy = mongoose.connection.readyState === 1;
    return { healthy, status: healthy ? "connected" : "unavailable", readyState: mongoose.connection.readyState, checkedAt: new Date() };
  }
}
