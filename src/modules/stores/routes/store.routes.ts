import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../common/utils/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { enforcePremiumPlan } from "../../../middleware/subscription.middleware";
import { successResponse } from "../../../common/http/api-response";
import { AppError } from "../../../common/errors/app-error";
import { StoreController } from "../controllers/store.controller";
import { addDomainSchema, createStoreSchema, updateStoreAvailabilitySchema, updateStoreSchema, setupDomainSchema } from "../validators/store.validators";
import { StoreModel } from "../models/store.model";

const controller = new StoreController();
export const storeRouter = Router();
export const storeStorefrontRouter = Router();

storeRouter.use(authenticate, authorize(Permissions.MANAGE_STORE));
storeRouter.get("/me", asyncHandler(controller.me));
storeRouter.post("/", validate(createStoreSchema), asyncHandler(controller.create));
storeRouter.post("/:id/setup-domain", validate(setupDomainSchema), asyncHandler(controller.setupDomain));
storeRouter.patch("/:id/availability", validate(updateStoreAvailabilitySchema), asyncHandler(controller.updateAvailability));
storeRouter.patch("/:id", validate(updateStoreSchema), asyncHandler(controller.update));
storeRouter.post("/:id/domains", enforcePremiumPlan("custom domains"), validate(addDomainSchema), asyncHandler(controller.addDomain));
storeRouter.delete("/:id/domains/:hostname", enforcePremiumPlan("custom domains"), asyncHandler(controller.deleteDomain));
storeRouter.get("/:id/dashboard-gate", asyncHandler(controller.dashboardGate));
storeRouter.delete("/:id", asyncHandler(controller.delete));

// Storefront store routes (public)
storeStorefrontRouter.get("/store", asyncHandler(async (req, res) => {
  let storeId: string | undefined = req.tenant?.storeId;
  const subdomainQuery = req.query.subdomain as string | undefined;

  // If no tenant from hostname, try to get from subdomain query param
  if (!storeId && subdomainQuery) {
    const store = await StoreModel.findOne({
      subdomain: subdomainQuery.toLowerCase(),
      status: "active"
    }).select("_id isOpen").lean();
    if (store) {
      storeId = String(store._id);
    }
  }

  if (!storeId) {
    throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
  }
  const store = await StoreModel.findById(storeId).lean();
  if (!store) {
    throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
  }
  return successResponse(res, store, "Store fetched successfully");
}));
