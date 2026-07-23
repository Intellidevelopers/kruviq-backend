import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { DiscountController } from "../controllers/discount.controller";
import { createDiscountSchema, updateDiscountSchema } from "../validators/discount.validators";
import { enforcePremiumPlan } from "../../../middleware/subscription.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { successResponse } from "../../../common/http/api-response";
import { AppError } from "../../../common/errors/app-error";
import { StoreModel } from "../../stores/models/store.model";
import { DiscountService } from "../services/discount.service";

const controller = new DiscountController();
const discountService = new DiscountService();
const crudRoutes = buildTenantCrudRoutes(
  controller,
  Permissions.MANAGE_PRODUCTS,
  createDiscountSchema,
  updateDiscountSchema,
  [enforcePremiumPlan("discount codes")]
);
export const discountRouter = Router();
export const discountStorefrontRouter = Router();
discountRouter.use(crudRoutes);

// Storefront discount routes (public)
discountStorefrontRouter.post("/discounts/validate", asyncHandler(async (req, res) => {
  let storeId: string | undefined = req.tenant?.storeId;
  const subdomainQuery = req.query.subdomain as string | undefined;

  // If no tenant from hostname, try to get from subdomain query param or request body
  if (!storeId && subdomainQuery) {
    const store = await StoreModel.findOne({
      subdomain: subdomainQuery.toLowerCase(),
      status: "active"
    }).select("_id").lean();
    if (store) {
      storeId = String(store._id);
    }
  }

  if (!storeId && req.body.storeId) {
    const store = await StoreModel.findOne({
      _id: req.body.storeId,
      status: "active"
    }).select("_id").lean();
    if (store) {
      storeId = String(store._id);
    }
  }

  if (!storeId) {
    throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
  }

  const { code, subtotal } = req.body;
  if (!code || typeof subtotal !== "number" || subtotal < 0) {
    throw new AppError(400, "INVALID_INPUT", "Code and subtotal are required");
  }

  const result = await discountService.validateAndCalculate(storeId, code, subtotal);
  return successResponse(res, {
    valid: true,
    discount: {
      code: result.discount.code,
      kind: result.discount.kind,
      value: result.discount.value,
      amount: result.amount,
      total: result.total
    }
  }, "Discount validated successfully");
}));
