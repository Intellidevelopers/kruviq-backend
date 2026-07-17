import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { AdminModuleController } from "../controllers/admin.controller";

const controller = new AdminModuleController();
export const adminRouter = Router();

adminRouter.use(authenticate, authorize(Permissions.MANAGE_PLATFORM));
adminRouter.get("/", asyncHandler(controller.summary));
adminRouter.get("/stores", asyncHandler(controller.stores));
