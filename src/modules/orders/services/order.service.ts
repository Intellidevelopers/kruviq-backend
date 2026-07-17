import { AppError } from "../../../common/errors/app-error";
import { StoreModel } from "../../stores/models/store.model";
import { OrderModel } from "../models/order.model";

export class OrderService {
  async create(ownerId: string, input: Record<string, unknown>) {
    const store = await StoreModel.exists({ _id: input.storeId, ownerId });
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    const items = input.items as Array<{ quantity: number; unitPrice: number }>;
    const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const order = await OrderModel.create({ ...input, total });
    await StoreModel.updateOne({ _id: input.storeId }, { $inc: { "usage.orders": 1 } });
    return order;
  }

  async ownerStoreIds(ownerId: string) {
    const stores = await StoreModel.find({ ownerId }).select("_id").lean();
    return stores.map((store) => store._id);
  }
}
