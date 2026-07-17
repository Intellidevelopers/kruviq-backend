import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { SettingController } from "../controllers/setting.controller";
import { createSettingSchema, updateSettingSchema } from "../validators/setting.validators";

export const settingRouter = buildTenantCrudRoutes(
  new SettingController(),
  Permissions.MANAGE_SETTINGS,
  createSettingSchema,
  updateSettingSchema
);
