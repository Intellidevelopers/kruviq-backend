import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { SubscriptionDocument } from "../models/subscription.model";
import { SubscriptionRepository } from "../repositories/subscription.repository";
import { StoreModel } from "../../stores/models/store.model";
import { AppError } from "../../../common/errors/app-error";

export class SubscriptionService extends BaseTenantService<SubscriptionDocument> {
  constructor() {
    super(new SubscriptionRepository(), ["plan", "status"]);
  }

  async updateSubscription(
    storeId: string,
    ownerId: string,
    input: { plan?: string; status?: string; renewsAt?: Date }
  ) {
    // Verify store exists and belongs to owner
    const store = await StoreModel.findOne({ _id: storeId, ownerId });
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }

    // Update subscription document
    const subscription = await this.repository.findOneAndUpdate(
      { storeId },
      { ...input },
      { new: true, upsert: true }
    );

    // Since we're using upsert: true, subscription should never be null
    if (!subscription) {
      throw new AppError(500, "INTERNAL_ERROR", "Failed to create/update subscription");
    }

    // Update store's embedded subscription field
    await StoreModel.updateOne(
      { _id: storeId },
      {
        "subscription.plan": subscription.plan,
        "subscription.renewsAt": subscription.renewsAt
      }
    );

    return subscription;
  }

  async update(storeIds: string[], id: string, input: Partial<SubscriptionDocument>) {
    const subscription = await super.update(storeIds, id, input);
    if (input.plan || input.renewsAt) {
      await StoreModel.updateOne(
        { _id: subscription.storeId },
        {
          ...(input.plan ? { "subscription.plan": subscription.plan } : {}),
          ...(input.renewsAt ? { "subscription.renewsAt": subscription.renewsAt } : {})
        }
      );
    }
    return subscription;
  }

  async getByStoreId(storeId: string, ownerId: string) {
    const store = await StoreModel.exists({ _id: storeId, ownerId });
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    return this.repository.findOne({ storeId }, { lean: true });
  }
}
