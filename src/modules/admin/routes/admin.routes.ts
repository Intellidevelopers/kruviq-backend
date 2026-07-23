import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../common/utils/async-handler";
import { AdminModuleController } from "../controllers/admin.controller";

const controller = new AdminModuleController();
export const adminRouter = Router();

adminRouter.use(authenticate, authorize(Permissions.MANAGE_PLATFORM));
adminRouter.get("/", asyncHandler(controller.summary));
adminRouter.get("/stores", asyncHandler(controller.stores));
adminRouter.patch("/stores/:id", asyncHandler(controller.updateStoreStatus));
adminRouter.delete("/stores/:id", asyncHandler(controller.deleteStore));
adminRouter.get("/users", asyncHandler(controller.users));
adminRouter.patch("/users/:id", asyncHandler(controller.updateUserRole));
adminRouter.delete("/users/:id", asyncHandler(controller.deleteUser));
adminRouter.get("/subscriptions", asyncHandler(controller.subscriptions));
adminRouter.patch("/subscriptions/:id", asyncHandler(controller.updateSubscription));
adminRouter.get("/orders", asyncHandler(controller.orders));
