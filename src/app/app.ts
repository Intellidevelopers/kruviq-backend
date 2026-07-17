import express from "express";
import morgan from "morgan";
import { errorMiddleware } from "../middleware/error.middleware";
import { securityMiddleware } from "../middleware/security.middleware";
import { tenantMiddleware } from "../middleware/tenant.middleware";
import { healthRouter } from "../modules/health/routes/health.routes";
import { buildRoutes } from "./routes";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(securityMiddleware);
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan("combined"));
  app.use(tenantMiddleware);
  app.use("/health", healthRouter);
  app.use("/api/v1", buildRoutes());
  app.use("/api/v2", buildRoutes());
  app.use(errorMiddleware);
  return app;
}
