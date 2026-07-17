import { Schema, Types, model } from "mongoose";

export interface DiscountDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  code: string;
  kind: "percentage" | "fixed";
  value: number;
  startsAt?: Date;
  endsAt?: Date;
  status: "active" | "inactive" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

const discountSchema = new Schema<DiscountDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    code: { type: String, required: true, trim: true },
    kind: { type: String, enum: ['percentage', 'fixed'], required: true },
    value: { type: Number, required: true, min: 0 },
    startsAt: Date,
    endsAt: Date,
    status: { type: String, enum: ['active', 'inactive', 'archived'], default: 'active', index: true }
  },
  { timestamps: true }
);

discountSchema.index({ storeId: 1, createdAt: -1 });
export const DiscountModel = model<DiscountDocument>("Discount", discountSchema);
