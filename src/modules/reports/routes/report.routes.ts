import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { ReportController } from "../controllers/report.controller";
import { createReportSchema, updateReportSchema } from "../validators/report.validators";

export const reportRouter = buildTenantCrudRoutes(
  new ReportController(),
  Permissions.READ_DASHBOARD,
  createReportSchema,
  updateReportSchema
);
