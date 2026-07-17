import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { ThemeController } from "../controllers/theme.controller";
import { createThemeSchema, updateThemeSchema } from "../validators/theme.validators";

export const themeRouter = buildTenantCrudRoutes(
  new ThemeController(),
  Permissions.MANAGE_STORE,
  createThemeSchema,
  updateThemeSchema
);
