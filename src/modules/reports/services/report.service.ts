import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { ReportDocument } from "../models/report.model";
import { ReportRepository } from "../repositories/report.repository";

export class ReportService extends BaseTenantService<ReportDocument> {
  constructor() {
    super(new ReportRepository(), ["name","kind","status"]);
  }
}
