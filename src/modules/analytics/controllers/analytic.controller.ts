import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { AnalyticsEventDocument } from "../models/analytic.model";
import { AnalyticsEventService } from "../services/analytic.service";

export class AnalyticsEventController extends BaseTenantController<AnalyticsEventDocument> {
  constructor() {
    super(new AnalyticsEventService(), new StoreRepository());
  }
}
