import { StoreModel } from "../../stores/models/store.model";
import { UserModel } from "../../users/models/user.model";
import { OrderModel } from "../../orders/models/order.model";

export class AdminModuleService {
  async platformSummary() {
    const [users, stores, orders, revenue] = await Promise.all([
      UserModel.countDocuments(),
      StoreModel.countDocuments(),
      OrderModel.countDocuments(),
      OrderModel.aggregate<{ total: number }>([{ $match: { status: "completed" } }, { $group: { _id: null, total: { $sum: "$total" } } }])
    ]);
    return { users, stores, orders, revenue: revenue[0]?.total ?? 0 };
  }

  async listStores(page = 1, limit = 20) {
    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const [items, total] = await Promise.all([
      StoreModel.find().sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
      StoreModel.countDocuments()
    ]);
    return { items, page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) };
  }
}
