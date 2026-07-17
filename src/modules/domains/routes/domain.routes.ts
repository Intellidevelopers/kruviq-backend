import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { DomainController } from "../controllers/domain.controller";
import { createDomainSchema, updateDomainSchema } from "../validators/domain.validators";

export const domainRouter = buildTenantCrudRoutes(
  new DomainController(),
  Permissions.MANAGE_STORE,
  createDomainSchema,
  updateDomainSchema
);
