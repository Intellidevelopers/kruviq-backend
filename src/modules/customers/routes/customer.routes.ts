import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { CustomerController } from "../controllers/customer.controller";
import { createCustomerSchema, updateCustomerSchema } from "../validators/customer.validators";

export const customerRouter = buildTenantCrudRoutes(
  new CustomerController(),
  Permissions.MANAGE_CUSTOMERS,
  createCustomerSchema,
  updateCustomerSchema
);
