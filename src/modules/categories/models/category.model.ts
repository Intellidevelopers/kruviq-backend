import { Schema, Types, model } from "mongoose";

export interface CategoryDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: Types.ObjectId;
  status: "active" | "inactive" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<CategoryDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    image: { type: String, trim: true },
    parentId: { type: Schema.Types.ObjectId, index: true },
    status: { type: String, enum: ['active', 'inactive', 'archived'], default: 'active', index: true }
  },
  { timestamps: true }
);

categorySchema.index({ storeId: 1, createdAt: -1 });
export const CategoryModel = model<CategoryDocument>("Category", categorySchema);
