import { Schema, Types, model } from "mongoose";

export interface PaymentDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  provider: string;
  reference: string;
  amount: number;
  currency: string;
  status: "pending" | "successful" | "failed" | "refunded";
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<PaymentDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    provider: { type: String, required: true, trim: true },
    reference: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, trim: true },
    status: { type: String, enum: ['pending', 'successful', 'failed', 'refunded'], default: 'pending', index: true }
  },
  { timestamps: true }
);

paymentSchema.index({ storeId: 1, createdAt: -1 });
export const PaymentModel = model<PaymentDocument>("Payment", paymentSchema);
