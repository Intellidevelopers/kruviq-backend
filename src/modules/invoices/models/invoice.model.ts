import { Schema, Types, model } from "mongoose";

export interface InvoiceDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  orderId: Types.ObjectId;
  customerId?: Types.ObjectId;
  invoiceNumber: string;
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
  status: "draft" | "sent" | "paid";
  sentAt?: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const invoiceSchema = new Schema<InvoiceDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true, unique: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", index: true },
    invoiceNumber: { type: String, required: true, unique: true, index: true },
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
    status: { type: String, enum: ["draft", "sent", "paid"], default: "draft", index: true },
    sentAt: Date,
    paidAt: Date
  },
  { timestamps: true }
);

invoiceSchema.index({ storeId: 1, createdAt: -1 });

export const InvoiceModel = model<InvoiceDocument>("Invoice", invoiceSchema);
