import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { AnalyticsEventController } from "../controllers/analytic.controller";
import { createAnalyticsEventSchema, updateAnalyticsEventSchema } from "../validators/analytic.validators";

export const analyticsEventRouter = buildTenantCrudRoutes(
  new AnalyticsEventController(),
  Permissions.READ_DASHBOARD,
  createAnalyticsEventSchema,
  updateAnalyticsEventSchema
);
