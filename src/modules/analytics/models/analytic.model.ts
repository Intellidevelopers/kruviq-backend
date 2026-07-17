import { Schema, Types, model } from "mongoose";

export interface AnalyticsEventDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  metric: "store_views" | "visitors" | "revenue" | "products_sold" | "conversion_rate" | "orders" | "whatsapp_clicks";
  value: number;
  period: "daily" | "weekly" | "monthly" | "yearly";
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const analyticsEventSchema = new Schema<AnalyticsEventDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    metric: { type: String, enum: ['store_views', 'visitors', 'revenue', 'products_sold', 'conversion_rate', 'orders', 'whatsapp_clicks'], required: true, index: true },
    value: { type: Number, required: true, min: 0 },
    period: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'], required: true, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

analyticsEventSchema.index({ storeId: 1, createdAt: -1 });
export const AnalyticsEventModel = model<AnalyticsEventDocument>("AnalyticsEvent", analyticsEventSchema);
