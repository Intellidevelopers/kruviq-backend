import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { PaymentController } from "../controllers/payment.controller";
import { createPaymentSchema, updatePaymentSchema } from "../validators/payment.validators";

export const paymentRouter = buildTenantCrudRoutes(
  new PaymentController(),
  Permissions.MANAGE_SETTINGS,
  createPaymentSchema,
  updatePaymentSchema
);
