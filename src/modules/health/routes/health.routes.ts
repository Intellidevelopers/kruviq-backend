import { Router } from "express";
import { asyncHandler } from "../../../middleware/async-handler";
import { HealthController } from "../controllers/health.controller";

export const healthRouter = Router();
const controller = new HealthController();

healthRouter.get("/", controller.api);
healthRouter.get("/database", controller.database);
healthRouter.get("/redis", asyncHandler(controller.redis));
