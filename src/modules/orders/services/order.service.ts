import { AppError } from "../../../common/errors/app-error";
import { StoreModel } from "../../stores/models/store.model";
import { OrderModel } from "../models/order.model";
import { CustomerModel } from "../../customers/models/customer.model";
import { UserModel } from "../../users/models/user.model";
import { sendEmail } from "../../../services/email.service";
import { emailTemplates } from "../../../services/email-templates";
import { DiscountService } from "../../discounts/services/discount.service";

function formatOrderId(orderId: unknown) {
  const raw = String(orderId);
  const shortCode = raw.slice(-6).toUpperCase();
  return `#${shortCode}`;
}

export class OrderService {
  private readonly discountService = new DiscountService();

  async create(ownerId: string | null, input: Record<string, unknown>) {
    const store = await StoreModel.findById(input.storeId).lean();
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    if (ownerId) {
      if (String(store.ownerId) !== ownerId) {
        throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
      }
    }
    const items = input.items as Array<{ name: string; quantity: number; unitPrice: number }>;
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    
    let total = subtotal;
    let discount: any = undefined;
    
    // Apply discount if code is provided
    if (input.discountCode) {
      const result = await this.discountService.validateAndCalculate(
        input.storeId as string,
        input.discountCode as string,
        subtotal
      );
      total = result.total;
      discount = {
        discountId: result.discount._id,
        code: result.discount.code,
        kind: result.discount.kind,
        value: result.discount.value,
        amount: result.amount
      };
    }
    
    // Create or update customer
    const customerInput = input.customer as { name: string; email: string; phone: string; address: string; state?: string };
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
        state: customerInput.state,
        status: "active"
      });
    } else {
      // Update customer if needed
      await CustomerModel.updateOne(
        { _id: customer._id },
        { 
          name: customerInput.name,
          phone: customerInput.phone,
          address: customerInput.address,
          state: customerInput.state
        }
      );
    }
    
    // Map payment methods to canonical values
    let paymentMethod = input.paymentMethod as string;
    if (paymentMethod === "transfer") paymentMethod = "bank_transfer";
    if (paymentMethod === "cod") paymentMethod = "cash_on_delivery";
    
    const order = await OrderModel.create({ 
      ...input, 
      paymentMethod,
      subtotal,
      discount,
      total, 
      customerId: customer._id,
      notes: input.notes
    });

    const displayOrderId = formatOrderId(order._id);
    
    // Send order confirmation email to customer
    await sendEmail(
      customerInput.email,
      "Order Confirmation - Kruviq",
      emailTemplates.orderConfirmation(customerInput.name, displayOrderId, total, items)
    );
    
    // Send new order notification to store owner
    const storeOwner = await UserModel.findById(store.ownerId).lean();
    if (storeOwner) {
      await sendEmail(
        storeOwner.email,
        "New Order Received! - Kruviq",
        emailTemplates.newOrderNotification(
          storeOwner.name,
          store.name,
          displayOrderId,
          customerInput.name,
          customerInput.email,
          total,
          items
        )
      );
    }
    
    await StoreModel.updateOne({ _id: input.storeId }, { $inc: { "usage.orders": 1 } });
    return order;
  }

  async ownerStoreIds(ownerId: string) {
    const stores = await StoreModel.find({ ownerId }).select("_id").lean();
    return stores.map((store) => store._id);
  }
}
