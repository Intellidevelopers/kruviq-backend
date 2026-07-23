import { Schema, Types, model } from "mongoose";

export interface ProductDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  name: string;
  description: string;
  images: string[];
  quantity: number;
  availability: "in_stock" | "out_of_stock" | "preorder";
  price: number;
  discount?: { kind: "percentage" | "fixed"; value: number; startsAt?: Date; endsAt?: Date };
  sizes: string[];
  colors: string[];
  categoryId?: Types.ObjectId;
  featured: boolean;
  sku?: string;
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  tags: string[];
  brand?: string;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    images: [{ type: String }],
    quantity: { type: Number, required: true, min: 0 },
    availability: { type: String, enum: ["in_stock", "out_of_stock", "preorder"], default: "in_stock", index: true },
    price: { type: Number, required: true, min: 0 },
    discount: {
      kind: { type: String, enum: ["percentage", "fixed"] },
      value: { type: Number, min: 0 },
      startsAt: Date,
      endsAt: Date
    },
    sizes: [{ type: String }],
    colors: [{ type: String }],
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", index: true },
    featured: { type: Boolean, default: false, index: true },
    sku: { type: String, trim: true, index: true },
    weight: { type: Number, min: 0 },
    dimensions: {
      length: { type: Number, min: 0 },
      width: { type: Number, min: 0 },
      height: { type: Number, min: 0 }
    },
    tags: [{ type: String, trim: true }],
    brand: { type: String, trim: true },
    isVisible: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

productSchema.index({ storeId: 1, name: "text", description: "text", tags: "text" });
export const ProductModel = model<ProductDocument>("Product", productSchema);
