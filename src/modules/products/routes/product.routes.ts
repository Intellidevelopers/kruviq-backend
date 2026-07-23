import { Router } from "express";
import multer from "multer";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { enforceProductLimit } from "../../../middleware/subscription.middleware";
import { validate } from "../../../middleware/validate.middleware";
import { successResponse } from "../../../common/http/api-response";
import { AppError } from "../../../common/errors/app-error";
import { ProductModel } from "../models/product.model";
import { ProductController } from "../controllers/product.controller";
import { ProductService } from "../services/product.service";
import { createProductSchema, updateProductSchema } from "../validators/product.validators";
import { StoreModel } from "../../stores/models/store.model";

const controller = new ProductController();
const productService = new ProductService();
export const productRouter = Router();
export const productStorefrontRouter = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 8 },
  fileFilter: (_req, file, callback) => {
    callback(null, file.mimetype.startsWith("image/"));
  }
});

productRouter.use(authenticate, authorize(Permissions.MANAGE_PRODUCTS));

productRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const page = Math.max(Number(req.query.page ?? 1), 1);
    const limit = Math.min(Math.max(Number(req.query.limit ?? 20), 1), 100);
    const skip = (page - 1) * limit;
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
    const filter = { storeId: { $in: storeIds } };
    const [items, total] = await Promise.all([
      ProductModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ProductModel.countDocuments(filter)
    ]);
    return successResponse(res, items, "Fetched successfully", 200, { page, limit, total });
  })
);

productRouter.post("/", enforceProductLimit(), upload.array("images", 8), validate(createProductSchema), asyncHandler(controller.create));
productRouter.post("/:id/duplicate", enforceProductLimit(), asyncHandler(controller.duplicate));
productRouter.patch(
  "/:id",
  upload.array("images", 8),
  validate(updateProductSchema),
  asyncHandler(async (req, res) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
    const uploadedImages = await productService.uploadProductImages(req.files as Express.Multer.File[]);
    const body = uploadedImages.length
      ? { ...req.body, images: [...(req.body.images ?? []), ...uploadedImages] }
      : req.body;
    const item = await ProductModel.findOneAndUpdate({ _id: req.params.id, storeId: { $in: storeIds } }, body, {
      new: true
    });
    return successResponse(res, item, "Updated successfully");
  })
);
productRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : await productService.ownerStoreIds(req.actor!.id);
    // Find product first to get storeId
    const product = await ProductModel.findOne({ _id: req.params.id, storeId: { $in: storeIds } });
    if (!product) {
      return successResponse(res, null, "Deleted successfully");
    }
    await ProductModel.deleteOne({ _id: product._id });
    // Decrement product count
    await StoreModel.updateOne(
      { _id: product.storeId },
      { $inc: { "usage.products": -1 } }
    );
    return successResponse(res, null, "Deleted successfully");
  })
);

// Storefront product routes (public)
productStorefrontRouter.get("/", asyncHandler(async (req, res) => {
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
  const filter = { storeId, isVisible: true };
  const [items, total] = await Promise.all([
    ProductModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ProductModel.countDocuments(filter)
  ]);
  return successResponse(res, items, "Products fetched successfully", 200, { page, limit, total });
}));

productStorefrontRouter.get("/:id", asyncHandler(async (req, res) => {
  let storeId: string | undefined = req.tenant?.storeId;
  const subdomainQuery = req.query.subdomain as string | undefined;
  const productId = req.params.id;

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
  const product = await ProductModel.findOne({ _id: productId, storeId, isVisible: true }).lean();
  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
  }
  return successResponse(res, product, "Product fetched successfully");
}));
