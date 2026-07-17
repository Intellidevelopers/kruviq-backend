import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { CategoryController } from "../controllers/category.controller";
import { createCategorySchema, updateCategorySchema } from "../validators/category.validators";

export const categoryRouter = buildTenantCrudRoutes(
  new CategoryController(),
  Permissions.MANAGE_PRODUCTS,
  createCategorySchema,
  updateCategorySchema
);
