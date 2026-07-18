import { AppError } from "../../../common/errors/app-error";
import { StoreModel } from "../../stores/models/store.model";
import { OrderModel } from "../models/order.model";
import { CustomerModel } from "../../customers/models/customer.model";

export class OrderService {
  async create(ownerId: string | null, input: Record<string, unknown>) {
    if (ownerId) {
      const store = await StoreModel.exists({ _id: input.storeId, ownerId });
      if (!store) {
        throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
      }
    }
    const items = input.items as Array<{ quantity: number; unitPrice: number }>;
    const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    
    // Create or update customer
    const customerInput = input.customer as { name: string; email: string; phone: string; address: string };
    let customer = await CustomerModel.findOne({ 
      storeId: input.storeId, 
      email: customerInput.email 
    }).lean();
    
    if (!customer) {
      customer = await CustomerModel.create({
        storeId: input.storeId,
        name: customerInput.name,
        email: customerInput.email,
        phone: customerInput.phone,
        address: customerInput.address,
        status: "active"
      });
    } else {
      // Update customer if needed
      await CustomerModel.updateOne(
        { _id: customer._id },
        { 
          name: customerInput.name,
          phone: customerInput.phone,
          address: customerInput.address 
        }
      );
    }
    
    const order = await OrderModel.create({ 
      ...input, 
      total, 
      customerId: customer._id 
    });
    
    await StoreModel.updateOne({ _id: input.storeId }, { $inc: { "usage.orders": 1 } });
    return order;
  }

  async ownerStoreIds(ownerId: string) {
    const stores = await StoreModel.find({ ownerId }).select("_id").lean();
    return stores.map((store) => store._id);
  }
}
