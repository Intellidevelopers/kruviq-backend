import { Schema, model, models } from "mongoose";

export function getGenericModel(name: string) {
  if (models[name]) {
    return models[name];
  }

  const schema = new Schema(
    {
      storeId: { type: Schema.Types.ObjectId, ref: "Store", index: true },
      name: { type: String, trim: true, index: true },
      email: { type: String, lowercase: true, trim: true, index: true },
      phone: { type: String, trim: true },
      status: { type: String, index: true },
      payload: { type: Schema.Types.Mixed, default: {} }
    },
    { timestamps: true, strict: false }
  );

  schema.index({ storeId: 1, createdAt: -1 });
  return model(name, schema);
}
