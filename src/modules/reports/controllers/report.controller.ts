import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { ReportDocument } from "../models/report.model";
import { ReportService } from "../services/report.service";

export class ReportController extends BaseTenantController<ReportDocument> {
  constructor() {
    super(new ReportService(), new StoreRepository());
  }
}
