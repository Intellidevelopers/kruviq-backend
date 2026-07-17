import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { DiscountController } from "../controllers/discount.controller";
import { createDiscountSchema, updateDiscountSchema } from "../validators/discount.validators";

export const discountRouter = buildTenantCrudRoutes(
  new DiscountController(),
  Permissions.MANAGE_PRODUCTS,
  createDiscountSchema,
  updateDiscountSchema
);
