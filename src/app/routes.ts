import { Router } from "express";
import { asyncHandler } from "../common/utils/async-handler";
import { successResponse } from "../common/http/api-response";
import { StoreModel } from "../modules/stores/models/store.model";
import { ProductModel } from "../modules/products/models/product.model";
import { OrderController } from "../modules/orders/controllers/order.controller";
import { validate } from "../middleware/validate.middleware";
import { createOrderSchema } from "../modules/orders/validators/order.validators";
import { DiscountService } from "../modules/discounts/services/discount.service";
import { adminRouter } from "../modules/admin/routes/admin.routes";
import { analyticsEventRouter } from "../modules/analytics/routes/analytic.routes";
import { authRouter } from "../modules/auth/routes/auth.routes";
import { categoryRouter } from "../modules/categories/routes/category.routes";
import { customerRouter } from "../modules/customers/routes/customer.routes";
import { dashboardRouter } from "../modules/dashboard/routes/dashboard.routes";
import { discountRouter } from "../modules/discounts/routes/discount.routes";
import { domainRouter } from "../modules/domains/routes/domain.routes";
import { emailsRouter } from "../modules/emails/routes/emails.routes";
import { healthRouter } from "../modules/health/routes/health.routes";
import { inventoryItemRouter } from "../modules/inventory/routes/inventory.routes";
import { notificationRouter } from "../modules/notifications/routes/notification.routes";
import { orderRouter } from "../modules/orders/routes/order.routes";
import { paymentRouter } from "../modules/payments/routes/payment.routes";
import { productRouter } from "../modules/products/routes/product.routes";
import { reportRouter } from "../modules/reports/routes/report.routes";
import { searchRouter } from "../modules/search/routes/search.routes";
import { settingRouter } from "../modules/settings/routes/setting.routes";
import { storeRouter } from "../modules/stores/routes/store.routes";
import { subscriptionRouter } from "../modules/subscriptions/routes/subscription.routes";
import { themeRouter } from "../modules/themes/routes/theme.routes";
import { uploadsRouter } from "../modules/uploads/routes/uploads.routes";
import { userRouter } from "../modules/users/routes/user.routes";
import { AppError } from "../common/errors/app-error";

const orderController = new OrderController();
const discountService = new DiscountService();

export function buildRoutes() {
  const router = Router();
  
  // Public storefront routes (use tenant middleware OR subdomain query param)
  router.get("/storefront/store", asyncHandler(async (req, res) => {
    let storeId: string | undefined = req.tenant?.storeId;
    const subdomainQuery = req.query.subdomain as string | undefined;

    // If no tenant from hostname, try to get from subdomain query param
    if (!storeId && subdomainQuery) {
      const store = await StoreModel.findOne({
        subdomain: subdomainQuery.toLowerCase(),
        status: "active"
      }).select("_id isOpen").lean();
      if (store) {
        storeId = String(store._id);
      }
    }

    if (!storeId) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    const store = await StoreModel.findById(storeId).lean();
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    return successResponse(res, store, "Store fetched successfully");
  }));

  // Validate discount code
  router.post("/storefront/discounts/validate", asyncHandler(async (req, res) => {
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

    const { code, subtotal } = req.body;
    if (!code || typeof subtotal !== "number" || subtotal < 0) {
      throw new AppError(400, "INVALID_INPUT", "Code and subtotal are required");
    }

    const result = await discountService.validateAndCalculate(storeId, code, subtotal);
    return successResponse(res, {
      valid: true,
      discount: {
        code: result.discount.code,
        kind: result.discount.kind,
        value: result.discount.value,
        amount: result.amount,
        total: result.total
      }
    }, "Discount validated successfully");
  }));
  
  router.get("/storefront/products", asyncHandler(async (req, res) => {
    let storeId: string | undefined = req.tenant?.storeId;
    const subdomainQuery = req.query.subdomain as string | undefined;

    // If no tenant from hostname, try to get from subdomain query param
    if (!storeId && subdomainQuery) {
      const store = await StoreModel.findOne({
        subdomain: subdomainQuery.toLowerCase(),
        status: "active"
      }).select("_id").lean();
      if (store) {
        storeId = String(store._id);
      }
    }

    if (!storeId) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit ?? 20), 1), 100);
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      ProductModel.find({ storeId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ProductModel.countDocuments({ storeId })
    ]);
    return successResponse(res, items, "Products fetched successfully", 200, { page, limit, total });
  }));

  router.post("/storefront/orders", validate(createOrderSchema), asyncHandler(async (req, res) => {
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
    return orderController.create(req, res);
  }));

  // Authenticated routes
  router.use("/auth", authRouter);
  router.use("/users", userRouter);
  router.use("/stores", storeRouter);
  router.use("/products", productRouter);
  router.use("/orders", orderRouter);
  router.use("/health", healthRouter);
  router.use("/categories", categoryRouter);
  router.use("/customers", customerRouter);
  router.use("/inventory", inventoryItemRouter);
  router.use("/analytics", analyticsEventRouter);
  router.use("/subscriptions", subscriptionRouter);
  router.use("/discounts", discountRouter);
  router.use("/themes", themeRouter);
  router.use("/notifications", notificationRouter);
  router.use("/reports", reportRouter);
  router.use("/payments", paymentRouter);
  router.use("/domains", domainRouter);
  router.use("/search", searchRouter);
  router.use("/uploads", uploadsRouter);
  router.use("/settings", settingRouter);
  router.use("/dashboard", dashboardRouter);
  router.use("/admin", adminRouter);
  router.use("/emails", emailsRouter);
  return router;
}
