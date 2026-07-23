import { RequestHandler, Router } from "express";
import { z } from "zod";
import { BaseTenantController } from "../controllers/base-tenant.controller";
import { TenantOwned } from "../services/base-tenant.service";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { asyncHandler } from "../utils/async-handler";
import { validate } from "../../middleware/validate.middleware";

export function buildTenantCrudRoutes<T extends TenantOwned>(
  controller: BaseTenantController<T>,
  permission: string,
  createSchema: z.ZodTypeAny,
  updateSchema: z.ZodTypeAny,
  routeMiddleware: RequestHandler[] = []
) {
  const router = Router();
  router.use(authenticate, authorize(permission));
  routeMiddleware.forEach((middleware) => router.use(middleware));
  router.get("/", asyncHandler(controller.list));
  router.post("/", validate(createSchema), asyncHandler(controller.create));
  router.patch("/:id", validate(updateSchema), asyncHandler(controller.update));
  router.delete("/:id", asyncHandler(controller.remove));
  return router;
}
