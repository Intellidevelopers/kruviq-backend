import { Schema, Types, model } from "mongoose";

export interface ThemeDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  settings: Record<string, unknown>;
  status: "active" | "inactive" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

const themeSchema = new Schema<ThemeDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    name: { type: String, required: true, trim: true },
    primaryColor: { type: String, required: true, trim: true },
    secondaryColor: { type: String, required: true, trim: true },
    fontFamily: { type: String, required: true, trim: true },
    settings: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ['active', 'inactive', 'archived'], default: 'active', index: true }
  },
  { timestamps: true }
);

themeSchema.index({ storeId: 1, createdAt: -1 });
export const ThemeModel = model<ThemeDocument>("Theme", themeSchema);
