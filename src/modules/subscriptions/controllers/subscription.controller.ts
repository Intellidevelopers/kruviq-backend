import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { SubscriptionDocument } from "../models/subscription.model";
import { SubscriptionService } from "../services/subscription.service";
import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";

export class SubscriptionController extends BaseTenantController<SubscriptionDocument> {
  private readonly subscriptionService = new SubscriptionService();

  constructor() {
    super(new SubscriptionService(), new StoreRepository());
  }

  updateSubscription = async (req: Request, res: Response) => {
    const subscription = await this.subscriptionService.updateSubscription(
      req.params.storeId,
      req.actor!.id,
      req.body
    );
    return successResponse(res, subscription, "Subscription updated successfully");
  };

  getByStore = async (req: Request, res: Response) => {
    const subscription = await this.subscriptionService.getByStoreId(
      req.params.storeId,
      req.actor!.id
    );
    return successResponse(res, subscription, "Subscription fetched successfully");
  };
}
