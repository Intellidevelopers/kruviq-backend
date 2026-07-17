import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { SubscriptionDocument } from "../models/subscription.model";
import { SubscriptionService } from "../services/subscription.service";

export class SubscriptionController extends BaseTenantController<SubscriptionDocument> {
  constructor() {
    super(new SubscriptionService(), new StoreRepository());
  }
}
