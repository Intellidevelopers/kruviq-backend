import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { NotificationController } from "../controllers/notification.controller";
import { createNotificationSchema, updateNotificationSchema } from "../validators/notification.validators";

export const notificationRouter = buildTenantCrudRoutes(
  new NotificationController(),
  Permissions.READ_DASHBOARD,
  createNotificationSchema,
  updateNotificationSchema
);
