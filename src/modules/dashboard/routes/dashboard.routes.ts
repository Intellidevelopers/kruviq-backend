import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../common/utils/async-handler";
import { DashboardModuleController } from "../controllers/dashboard.controller";

const controller = new DashboardModuleController();
export const dashboardRouter = Router();

dashboardRouter.use(authenticate, authorize(Permissions.READ_DASHBOARD));
dashboardRouter.get("/", asyncHandler(controller.summary));
