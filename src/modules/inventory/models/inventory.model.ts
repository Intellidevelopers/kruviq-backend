import { Schema, Types, model } from "mongoose";

export interface InventoryItemDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  productId: Types.ObjectId;
  sku: string;
  quantity: number;
  lowStockThreshold: number;
  reservedQuantity: number;
  status: "in_stock" | "low_stock" | "out_of_stock";
  createdAt: Date;
  updatedAt: Date;
}

const inventoryItemSchema = new Schema<InventoryItemDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, required: true, index: true },
    sku: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    lowStockThreshold: { type: Number, required: true, min: 0 },
    reservedQuantity: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['in_stock', 'low_stock', 'out_of_stock'], default: 'in_stock', index: true }
  },
  { timestamps: true }
);

inventoryItemSchema.index({ storeId: 1, createdAt: -1 });
export const InventoryItemModel = model<InventoryItemDocument>("InventoryItem", inventoryItemSchema);
