import { Schema, Types, model } from "mongoose";

export interface CustomerDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  address: string;
  state?: string;
  status: "active" | "blocked";
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<CustomerDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    state: { type: String },
    status: { type: String, enum: ['active', 'blocked'], default: 'active', index: true }
  },
  { timestamps: true }
);

customerSchema.index({ storeId: 1, createdAt: -1 });
export const CustomerModel = model<CustomerDocument>("Customer", customerSchema);
