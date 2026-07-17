import { ProductModel } from "../../products/models/product.model";
import { OrderModel } from "../../orders/models/order.model";
import { CustomerModel } from "../../customers/models/customer.model";

export class SearchModuleService {
  async search(storeIds: string[], query: string, type = "all", limit = 20) {
    const safeLimit = Math.min(Math.max(Number(limit), 1), 50);
    const tasks: Array<Promise<unknown>> = [];

    if (type === "all" || type === "products") {
      tasks.push(ProductModel.find({ storeId: { $in: storeIds }, $text: { $search: query } }).limit(safeLimit).lean());
    }
    if (type === "all" || type === "orders") {
      tasks.push(
        OrderModel.find({
          storeId: { $in: storeIds },
          $or: [{ "customer.name": { $regex: query, $options: "i" } }, { "customer.email": { $regex: query, $options: "i" } }]
        })
          .limit(safeLimit)
          .lean()
      );
    }
    if (type === "all" || type === "customers") {
      tasks.push(
        CustomerModel.find({
          storeId: { $in: storeIds },
          $or: [{ name: { $regex: query, $options: "i" } }, { email: { $regex: query, $options: "i" } }, { phone: { $regex: query, $options: "i" } }]
        })
          .limit(safeLimit)
          .lean()
      );
    }

    const [products = [], orders = [], customers = []] = await Promise.all(tasks);
    return { products, orders, customers };
  }
}
