import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { SubscriptionDocument } from "../models/subscription.model";
import { SubscriptionRepository } from "../repositories/subscription.repository";

export class SubscriptionService extends BaseTenantService<SubscriptionDocument> {
  constructor() {
    super(new SubscriptionRepository(), ["plan","status"]);
  }
}
