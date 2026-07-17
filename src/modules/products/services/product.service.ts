import { AppError } from "../../../common/errors/app-error";
import { StoreModel } from "../../stores/models/store.model";
import { UploadsModuleService } from "../../uploads/services/uploads.service";
import { ProductModel } from "../models/product.model";

export class ProductService {
  private readonly uploads = new UploadsModuleService();

  async uploadProductImages(files: Express.Multer.File[] = []) {
    if (!files.length) return [];
    const uploaded = await Promise.all(
      files.map((file) => this.uploads.uploadImage(file, "kruviq/products"))
    );
    return uploaded.map((image) => image.url);
  }

  async create(ownerId: string, input: Record<string, unknown>) {
    const storeId = input.storeId as string;
    const store = await StoreModel.findOne({ _id: storeId, ownerId });
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    const product = await ProductModel.create(input);
    await StoreModel.updateOne(
      { _id: storeId },
      { $inc: { "usage.products": 1 }, $set: { "onboarding.firstProductCreated": true, status: "active" } }
    );
    return product;
  }

  async duplicate(ownerId: string, productId: string) {
    const product = await ProductModel.findById(productId).lean();
    if (!product) {
      throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found");
    }
    const store = await StoreModel.exists({ _id: product.storeId, ownerId });
    if (!store) {
      throw new AppError(403, "FORBIDDEN", "Cannot duplicate this product");
    }
    const copy = { ...product, _id: undefined, name: `${product.name} Copy`, featured: false };
    return ProductModel.create(copy);
  }

  async ownerStoreIds(ownerId: string) {
    const stores = await StoreModel.find({ ownerId }).select("_id").lean();
    return stores.map((store) => store._id);
  }
}
