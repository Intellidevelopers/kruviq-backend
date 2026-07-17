import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createInventoryItemSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    productId: z.string().regex(/^[a-f\d]{24}$/i),
    sku: z.string().min(1),
    quantity: z.number().min(0),
    lowStockThreshold: z.number().min(0),
    reservedQuantity: z.number().min(0),
    status: z.enum(['in_stock', 'low_stock', 'out_of_stock']).default('in_stock')
  })
});

export const updateInventoryItemSchema = z.object({
  body: createInventoryItemSchema.shape.body.partial()
});
