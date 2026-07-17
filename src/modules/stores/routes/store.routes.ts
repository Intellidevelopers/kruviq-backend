import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { StoreController } from "../controllers/store.controller";
import { addDomainSchema, createStoreSchema, updateStoreSchema, setupDomainSchema } from "../validators/store.validators";

const controller = new StoreController();
export const storeRouter = Router();

storeRouter.use(authenticate, authorize(Permissions.MANAGE_STORE));
storeRouter.get("/me", asyncHandler(controller.me));
storeRouter.post("/", validate(createStoreSchema), asyncHandler(controller.create));
storeRouter.post("/:id/setup-domain", validate(setupDomainSchema), asyncHandler(controller.setupDomain));
storeRouter.patch("/:id", validate(updateStoreSchema), asyncHandler(controller.update));
storeRouter.post("/:id/domains", validate(addDomainSchema), asyncHandler(controller.addDomain));
storeRouter.get("/:id/dashboard-gate", asyncHandler(controller.dashboardGate));
