import { Schema, Types, model } from "mongoose";

export interface SettingDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  key: string;
  value: Record<string, unknown>;
  group: string;
  isSecret: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const settingSchema = new Schema<SettingDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    key: { type: String, required: true, trim: true },
    value: { type: Schema.Types.Mixed, default: {} },
    group: { type: String, required: true, trim: true },
    isSecret: { type: Boolean, default: false }
  },
  { timestamps: true }
);

settingSchema.index({ storeId: 1, createdAt: -1 });
export const SettingModel = model<SettingDocument>("Setting", settingSchema);
