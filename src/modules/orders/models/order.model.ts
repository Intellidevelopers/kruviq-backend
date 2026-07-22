import { Schema, Types, model } from "mongoose";

export interface OrderDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  customerId?: Types.ObjectId;
  status: "pending" | "processing" | "completed" | "cancelled" | "pending_payment";
  paymentMethod?: "bank_transfer" | "cash_on_delivery" | "transfer" | "cod";
  paymentStatus?: "pending" | "paid" | "failed";
  items: Array<{ productId: Types.ObjectId; name: string; quantity: number; unitPrice: number }>;
  subtotal: number;
  discount?: {
    discountId: Types.ObjectId;
    code: string;
    kind: "percentage" | "fixed";
    value: number;
    amount: number;
  };
  total: number;
  customer: { name: string; email: string; phone: string; address: string; state?: string };
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<OrderDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", index: true },
    status: { type: String, enum: ["pending", "processing", "completed", "cancelled", "pending_payment"], default: "pending", index: true },
    paymentMethod: { type: String, enum: ["bank_transfer", "cash_on_delivery", "transfer", "cod"] },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPrice: { type: Number, required: true, min: 0 }
      }
    ],
    subtotal: { type: Number, required: true, min: 0 },
    discount: {
      discountId: { type: Schema.Types.ObjectId, ref: "Discount" },
      code: { type: String },
      kind: { type: String, enum: ["percentage", "fixed"] },
      value: { type: Number, min: 0 },
      amount: { type: Number, min: 0 }
    },
    total: { type: Number, required: true, min: 0 },
    customer: {
      name: { type: String, required: true },
      email: { type: String, required: true, lowercase: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      state: String
    },
    notes: String
  },
  { timestamps: true }
);

orderSchema.index({ storeId: 1, status: 1, createdAt: -1 });
export const OrderModel = model<OrderDocument>("Order", orderSchema);
