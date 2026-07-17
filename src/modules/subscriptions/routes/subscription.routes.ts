import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { SubscriptionController } from "../controllers/subscription.controller";
import { createSubscriptionSchema, updateSubscriptionSchema } from "../validators/subscription.validators";

export const subscriptionRouter = buildTenantCrudRoutes(
  new SubscriptionController(),
  Permissions.MANAGE_SETTINGS,
  createSubscriptionSchema,
  updateSubscriptionSchema
);
