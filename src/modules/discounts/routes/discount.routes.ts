import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { DiscountController } from "../controllers/discount.controller";
import { createDiscountSchema, updateDiscountSchema } from "../validators/discount.validators";
import { enforcePremiumPlan } from "../../../middleware/subscription.middleware";

const controller = new DiscountController();
const crudRoutes = buildTenantCrudRoutes(
  controller,
  Permissions.MANAGE_PRODUCTS,
  createDiscountSchema,
  updateDiscountSchema,
  [enforcePremiumPlan("discount codes")]
);
export const discountRouter = Router();
discountRouter.use(crudRoutes);
