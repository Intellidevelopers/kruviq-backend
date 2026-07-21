import { Schema, Types, model } from "mongoose";

export interface SubscriptionDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  plan: "free" | "starter" | "business" | "premium" | "growth" | "scale";
  status: "active" | "past_due" | "cancelled";
  renewsAt?: Date;
  usage: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<SubscriptionDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    plan: { type: String, enum: ['free', 'starter', 'business', 'premium', 'growth', 'scale'], required: true, index: true },
    status: { type: String, enum: ['active', 'past_due', 'cancelled'], default: 'active', index: true },
    renewsAt: Date,
    usage: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

subscriptionSchema.index({ storeId: 1, createdAt: -1 });
export const SubscriptionModel = model<SubscriptionDocument>("Subscription", subscriptionSchema);
