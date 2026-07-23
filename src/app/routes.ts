import { Router } from "express";
import { adminRouter } from "../modules/admin/routes/admin.routes";
import { analyticsEventRouter } from "../modules/analytics/routes/analytic.routes";
import { authRouter } from "../modules/auth/routes/auth.routes";
import { categoryRouter } from "../modules/categories/routes/category.routes";
import { customerRouter } from "../modules/customers/routes/customer.routes";
import { dashboardRouter } from "../modules/dashboard/routes/dashboard.routes";
import { discountRouter, discountStorefrontRouter } from "../modules/discounts/routes/discount.routes";
import { domainRouter } from "../modules/domains/routes/domain.routes";
import { emailsRouter } from "../modules/emails/routes/emails.routes";
import { healthRouter } from "../modules/health/routes/health.routes";
import { inventoryItemRouter } from "../modules/inventory/routes/inventory.routes";
import { notificationRouter } from "../modules/notifications/routes/notification.routes";
import { orderRouter, orderStorefrontRouter } from "../modules/orders/routes/order.routes";
import { paymentRouter } from "../modules/payments/routes/payment.routes";
import { productRouter, productStorefrontRouter } from "../modules/products/routes/product.routes";
import { reportRouter } from "../modules/reports/routes/report.routes";
import { searchRouter } from "../modules/search/routes/search.routes";
import { settingRouter } from "../modules/settings/routes/setting.routes";
import { storeRouter, storeStorefrontRouter } from "../modules/stores/routes/store.routes";
import { subscriptionRouter } from "../modules/subscriptions/routes/subscription.routes";
import { themeRouter } from "../modules/themes/routes/theme.routes";
import { uploadsRouter } from "../modules/uploads/routes/uploads.routes";
import { userRouter } from "../modules/users/routes/user.routes";
import { invoiceRouter } from "../modules/invoices/routes/invoice.routes";

export function buildRoutes() {
  const router = Router();
  
  // Public storefront routes (use tenant middleware OR subdomain query param)
  const storefrontRouter = Router();
  storefrontRouter.use(storeStorefrontRouter);
  storefrontRouter.use(discountStorefrontRouter);
  storefrontRouter.use("/products", productStorefrontRouter);
  storefrontRouter.use(orderStorefrontRouter);
  router.use("/storefront", storefrontRouter);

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
  router.use("/invoices", invoiceRouter);
  return router;
}
