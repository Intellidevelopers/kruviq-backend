import { OrderModel } from "../../orders/models/order.model";
import { ProductModel } from "../../products/models/product.model";
import { CustomerModel } from "../../customers/models/customer.model";
import { AnalyticsEventModel } from "../../analytics/models/analytic.model";

export class DashboardModuleService {
  async summary(storeIds: string[]) {
    const [orders, revenue, products, customers, visitors] = await Promise.all([
      OrderModel.countDocuments({ storeId: { $in: storeIds } }),
      OrderModel.aggregate<{ total: number }>([
        { $match: { storeId: { $in: storeIds }, status: "completed" } },
        { $group: { _id: null, total: { $sum: "$total" } } }
      ]),
      ProductModel.countDocuments({ storeId: { $in: storeIds } }),
      CustomerModel.countDocuments({ storeId: { $in: storeIds } }),
      AnalyticsEventModel.aggregate<{ total: number }>([
        { $match: { storeId: { $in: storeIds }, metric: "visitors" } },
        { $group: { _id: null, total: { $sum: "$value" } } }
      ])
    ]);

    return {
      revenue: revenue[0]?.total ?? 0,
      visitors: visitors[0]?.total ?? 0,
      orders,
      products,
      customers
    };
  }
}
