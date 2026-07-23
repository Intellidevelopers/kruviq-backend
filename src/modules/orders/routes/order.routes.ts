import { Router } from "express";
import { successResponse } from "../../../common/http/api-response";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { AppError } from "../../../common/errors/app-error";
import { OrderController } from "../controllers/order.controller";
import { OrderModel } from "../models/order.model";
import { OrderService } from "../services/order.service";
import { StoreModel } from "../../stores/models/store.model";
import { createOrderSchema, updateOrderSchema } from "../validators/order.validators";

const controller = new OrderController();
const orderService = new OrderService();
export const orderRouter = Router();

orderRouter.use(authenticate, authorize(Permissions.MANAGE_ORDERS));

orderRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit ?? 20), 1), 100);
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await orderService.ownerStoreIds(req.actor!.id);
    const filter = { storeId: { $in: storeIds }, ...(status ? { status } : {}) };
    const [items, total] = await Promise.all([
      OrderModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      OrderModel.countDocuments(filter)
    ]);
    return successResponse(res, items, "Fetched successfully", 200, { page, limit, total });
  })
);

orderRouter.post("/", validate(createOrderSchema), asyncHandler(controller.create));
orderRouter.patch(
  "/:id",
  validate(updateOrderSchema),
  asyncHandler(async (req, res) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await orderService.ownerStoreIds(req.actor!.id);
    const item = await OrderModel.findOneAndUpdate({ _id: req.params.id, storeId: { $in: storeIds } }, req.body, {
      new: true
    });
    return successResponse(res, item, "Updated successfully");
  })
);
orderRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await orderService.ownerStoreIds(req.actor!.id);
    await OrderModel.deleteOne({ _id: req.params.id, storeId: { $in: storeIds } });
    return successResponse(res, null, "Deleted successfully");
  })
);

export const orderStorefrontRouter = Router();
// Storefront order routes (public)
orderStorefrontRouter.post("/orders", validate(createOrderSchema), asyncHandler(async (req, res) => {
  let storeId: string | undefined = req.tenant?.storeId;
  const subdomainQuery = req.query.subdomain as string | undefined;

  // If no tenant from hostname, try to get from subdomain query param or request body
  if (!storeId && subdomainQuery) {
    const store = await StoreModel.findOne({
      subdomain: subdomainQuery.toLowerCase(),
      status: "active"
    }).select("_id").lean();
    if (store) {
      storeId = String(store._id);
    }
  }

  if (!storeId && req.body.storeId) {
    const store = await StoreModel.findOne({
      _id: req.body.storeId,
      status: "active"
    }).select("_id").lean();
    if (store) {
      storeId = String(store._id);
    }
  }

  if (!storeId) {
    throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
  }

  const store = await StoreModel.findById(storeId).select("isOpen").lean();
  if (store?.isOpen === false) {
    throw new AppError(423, "STORE_CLOSED", "This store is currently closed");
  }

  req.body.storeId = storeId;
  return controller.create(req, res);
}));
