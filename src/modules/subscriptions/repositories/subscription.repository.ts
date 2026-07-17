import { BaseRepository } from "../../../common/repositories/base.repository";
import { SubscriptionDocument, SubscriptionModel } from "../models/subscription.model";

export class SubscriptionRepository extends BaseRepository<SubscriptionDocument> {
  constructor() {
    super(SubscriptionModel);
  }
}
