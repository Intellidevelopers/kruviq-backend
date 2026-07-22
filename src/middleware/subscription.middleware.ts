import { NextFunction, Request, Response } from "express";
import { AppError } from "../common/errors/app-error";
import { StoreModel } from "../modules/stores/models/store.model";

const productLimits: Record<string, number> = {
  free: 20,
  starter: 100,
  business: Number.MAX_SAFE_INTEGER,
  premium: Number.MAX_SAFE_INTEGER,
  growth: Number.MAX_SAFE_INTEGER,
  scale: Number.MAX_SAFE_INTEGER
};

const premiumPlans = new Set(["starter", "business", "premium", "growth", "scale"]);

export function enforceProductLimit() {
  return async (req: Request, _res: Response, next: NextFunction) => {
    let storeId = req.actor?.storeId ?? req.tenant?.storeId ?? req.body?.storeId;
    
    // If no storeId yet but we have a productId param, get storeId from the product
    if (!storeId && req.params?.id) {
      const { ProductModel } = await import("../modules/products/models/product.model");
      const product = await ProductModel.findById(req.params.id).select("storeId").lean();
      if (!product) {
        throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
      }
      storeId = product.storeId;
    }

    if (!storeId) {
      throw new AppError(400, "STORE_CONTEXT_REQUIRED", "Store context is required (provide storeId in request body or use a store-specific access token/subdomain)");
    }
    const store = await StoreModel.findById(storeId).select("subscription usage ownerId").lean();
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    // Verify the actor owns this store
    if (req.actor?.id && String(store.ownerId) !== String(req.actor.id)) {
      throw new AppError(403, "FORBIDDEN", "You do not have permission to access this store");
    }
    const limit = productLimits[store.subscription?.plan ?? "free"] ?? productLimits.free;
    if ((store.usage?.products ?? 0) >= limit) {
      throw new AppError(402, "PLAN_LIMIT_REACHED", "Product limit reached for the current plan");
    }
    next();
  };
}

export function enforcePremiumPlan(featureName: string = "this feature") {
  return async (req: Request, _res: Response, next: NextFunction) => {
    console.log('enforcePremiumPlan: req.actor: ', req.actor);
    let storeId: string | undefined = req.actor?.storeId ?? req.tenant?.storeId ?? req.body?.storeId;
    console.log('enforcePremiumPlan: initial storeId: ', storeId);
    
    // If no storeId found yet, fetch the user's first store
    if (!storeId && req.actor?.id) {
      console.log('enforcePremiumPlan: fetching store for owner: ', req.actor.id);
      const store = await StoreModel.findOne({ ownerId: req.actor.id }).sort({ createdAt: -1 }).select("_id subscription ownerId").lean();
      console.log('enforcePremiumPlan: found store: ', store);
      if (store) {
        storeId = String(store._id);
      }
    }
    
    if (!storeId) {
      throw new AppError(400, "STORE_CONTEXT_REQUIRED", "Store context is required");
    }
    const store = await StoreModel.findById(storeId).select("subscription ownerId").lean();
    console.log('enforcePremiumPlan: store: ', store);
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    // Verify the actor owns this store
    if (req.actor?.id && String(store.ownerId) !== String(req.actor.id)) {
      throw new AppError(403, "FORBIDDEN", "You do not have permission to access this store");
    }
    const plan = store.subscription?.plan ?? "free";
    console.log('enforcePremiumPlan: plan: ', plan);
    if (!premiumPlans.has(plan)) {
      throw new AppError(402, "UPGRADE_REQUIRED", `A paid plan is required to use ${featureName}`);
    }
    next();
  };
}
