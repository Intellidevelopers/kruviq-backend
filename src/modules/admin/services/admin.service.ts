import { StoreModel } from "../../stores/models/store.model";
import { UserModel } from "../../users/models/user.model";
import { OrderModel } from "../../orders/models/order.model";
import { SubscriptionModel } from "../../subscriptions/models/subscription.model";
import { Types } from "mongoose";

export class AdminModuleService {
  async platformSummary() {
    const [users, stores, orders, activeSubscriptions, mrr] = await Promise.all([
      UserModel.countDocuments(),
      StoreModel.countDocuments(),
      OrderModel.countDocuments(),
      SubscriptionModel.countDocuments({ status: "active" }),
      // For now, let's just return 0 for MRR, since we don't have actual billing data yet
      Promise.resolve(0)
    ]);
    return { 
      totalUsers: users, 
      totalStores: stores, 
      totalOrders: orders, 
      activeSubscriptions,
      mrr 
    };
  }

  async listStores(page = 1, limit = 20, search?: string) {
    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const filter = search 
      ? { $or: [{ name: { $regex: search, $options: "i" } }] } 
      : {};
    const [items, total] = await Promise.all([
      StoreModel.find(filter).sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
      StoreModel.countDocuments(filter)
    ]);
    return { items, page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) };
  }

  async updateStoreStatus(storeId: string, status: "active" | "suspended") {
    const store = await StoreModel.findByIdAndUpdate(storeId, { status }, { new: true }).lean();
    if (!store) throw new Error("Store not found");
    return store;
  }

  async deleteStore(storeId: string) {
    await StoreModel.findByIdAndDelete(storeId);
  }

  async listUsers(page = 1, limit = 20, search?: string) {
    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const filter = search 
      ? { $or: [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }] } 
      : {};
    const [items, total] = await Promise.all([
      UserModel.find(filter).sort({ createdAt: -1 }).skip((safePage - 1) * safeLimit).limit(safeLimit).lean(),
      UserModel.countDocuments(filter)
    ]);
    return { items, page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) };
  }

  async updateUserRole(userId: string, role: string) {
    const user = await UserModel.findByIdAndUpdate(userId, { role }, { new: true }).lean();
    if (!user) throw new Error("User not found");
    return user;
  }

  async deleteUser(userId: string) {
    await UserModel.findByIdAndDelete(userId);
  }

  async listSubscriptions(page = 1, limit = 20, search?: string) {
    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    
    // First get all subscriptions, then populate store info
    const subscriptions = await SubscriptionModel.find()
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean();
    
    // Get unique store ids
    const storeIds = subscriptions.map(sub => sub.storeId).filter(id => id) as Types.ObjectId[];
    const stores = await StoreModel.find({ _id: { $in: storeIds } }).lean();
    const storeMap = new Map(stores.map(store => [store._id.toString(), store]));
    
    // Combine subscription with store info
    const items = subscriptions.map(sub => ({
      ...sub,
      store: storeMap.get(sub.storeId?.toString())
    }));
    
    const total = await SubscriptionModel.countDocuments();
    
    return { items, page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) };
  }

  async updateSubscription(subscriptionId: string, data: { plan?: string; status?: string }) {
    const subscription = await SubscriptionModel.findByIdAndUpdate(subscriptionId, data, { new: true }).lean();
    if (!subscription) throw new Error("Subscription not found");
    
    // Also update the store's embedded subscription
    if (data.plan) {
      await StoreModel.updateOne({ _id: subscription.storeId }, { "subscription.plan": data.plan });
    }
    
    return subscription;
  }

  async listOrders(page = 1, limit = 20, search?: string) {
    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const filter = search 
      ? { $or: [{ "customer.name": { $regex: search, $options: "i" } }, { "customer.email": { $regex: search, $options: "i" } }] } 
      : {};
    
    // Get orders with store info
    const orders = await OrderModel.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean();
    
    const storeIds = orders.map(order => order.storeId).filter(id => id) as Types.ObjectId[];
    const stores = await StoreModel.find({ _id: { $in: storeIds } }).lean();
    const storeMap = new Map(stores.map(store => [store._id.toString(), store]));
    
    const items = orders.map(order => ({
      ...order,
      store: storeMap.get(order.storeId?.toString())
    }));
    
    const total = await OrderModel.countDocuments(filter);
    
    return { items, page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) };
  }
}
