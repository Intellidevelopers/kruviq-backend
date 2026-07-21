import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { SubscriptionController } from "../controllers/subscription.controller";
import { createSubscriptionSchema, updateSubscriptionSchema } from "../validators/subscription.validators";

const controller = new SubscriptionController();
export const subscriptionRouter = Router();
// Keep the existing CRUD routes
const crudRoutes = buildTenantCrudRoutes(
  controller,
  Permissions.MANAGE_SETTINGS,
  createSubscriptionSchema,
  updateSubscriptionSchema
);
subscriptionRouter.use(crudRoutes);
// Add custom subscription endpoints
subscriptionRouter.use(authenticate, authorize(Permissions.MANAGE_SETTINGS));
subscriptionRouter.get("/store/:storeId", asyncHandler(controller.getByStore));
subscriptionRouter.patch("/store/:storeId", asyncHandler(controller.updateSubscription));
