import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../common/utils/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { enforcePremiumPlan } from "../../../middleware/subscription.middleware";
import { StoreController } from "../controllers/store.controller";
import { addDomainSchema, createStoreSchema, updateStoreAvailabilitySchema, updateStoreSchema, setupDomainSchema } from "../validators/store.validators";

const controller = new StoreController();
export const storeRouter = Router();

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
