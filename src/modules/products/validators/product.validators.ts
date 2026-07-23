import { z } from "zod";

const arrayFromForm = z.preprocess((value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [value];
  } catch {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
}, z.array(z.string()));

const discountFromForm = z.preprocess((value) => {
  if (!value || typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}, z.object({
  kind: z.enum(["percentage", "fixed"]),
  value: z.coerce.number().min(0),
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional()
}).optional());

const dimensionsFromForm = z.preprocess((value) => {
  if (!value || typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}, z.object({
  length: z.coerce.number().min(0).optional(),
  width: z.coerce.number().min(0).optional(),
  height: z.coerce.number().min(0).optional()
}).optional());

export const createProductSchema = z.object({
  body: z.object({
    storeId: z.string().optional(),
    name: z.string().min(2).max(160),
    description: z.string().min(10).max(5000),
    images: arrayFromForm.pipe(z.array(z.string().url())).default([]),
    quantity: z.coerce.number().int().min(0),
    availability: z.enum(["in_stock", "out_of_stock", "preorder"]).default("in_stock"),
    price: z.coerce.number().min(0),
    discount: discountFromForm,
    sizes: arrayFromForm.default([]),
    colors: arrayFromForm.default([]),
    categoryId: z.string().optional(),
    featured: z.coerce.boolean().default(false),
    sku: z.string().trim().optional(),
    weight: z.coerce.number().min(0).optional(),
    dimensions: dimensionsFromForm,
    tags: arrayFromForm.default([]),
    brand: z.string().trim().optional(),
    isVisible: z.coerce.boolean().default(true)
  })
});

export const updateProductSchema = z.object({
  body: createProductSchema.shape.body.partial()
});
