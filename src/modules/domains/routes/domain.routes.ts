import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { DomainController } from "../controllers/domain.controller";
import { createDomainSchema, updateDomainSchema } from "../validators/domain.validators";
import { enforcePremiumPlan } from "../../../middleware/subscription.middleware";

const controller = new DomainController();
const crudRoutes = buildTenantCrudRoutes(
  controller,
  Permissions.MANAGE_STORE,
  createDomainSchema,
  updateDomainSchema
);
export const domainRouter = Router();
// Apply premium plan enforcement to all domain CRUD endpoints
domainRouter.use(enforcePremiumPlan("custom domains"));
domainRouter.use(crudRoutes);
