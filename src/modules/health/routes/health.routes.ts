import { Router } from "express";
import { HealthController } from "../controllers/health.controller";

export const healthRouter = Router();
const controller = new HealthController();

healthRouter.get("/", controller.api);
healthRouter.get("/database", controller.database);
