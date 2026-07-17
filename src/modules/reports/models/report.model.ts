import { Schema, Types, model } from "mongoose";

export interface ReportDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  name: string;
  kind: "orders" | "customers" | "inventory" | "analytics";
  status: "queued" | "processing" | "completed" | "failed";
  fileUrl?: string;
  filters: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const reportSchema = new Schema<ReportDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    name: { type: String, required: true, trim: true },
    kind: { type: String, enum: ['orders', 'customers', 'inventory', 'analytics'], required: true, index: true },
    status: { type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued', index: true },
    fileUrl: { type: String, trim: true },
    filters: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

reportSchema.index({ storeId: 1, createdAt: -1 });
export const ReportModel = model<ReportDocument>("Report", reportSchema);
