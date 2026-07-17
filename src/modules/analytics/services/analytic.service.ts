import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { AnalyticsEventDocument } from "../models/analytic.model";
import { AnalyticsEventRepository } from "../repositories/analytic.repository";

export class AnalyticsEventService extends BaseTenantService<AnalyticsEventDocument> {
  constructor() {
    super(new AnalyticsEventRepository(), ["metric","period"]);
  }
}
