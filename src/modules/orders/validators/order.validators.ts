import { z } from "zod";

export const createOrderSchema = z.object({
  body: z.object({
    storeId: z.string().optional(),
    customerId: z.string().optional(),
    discountCode: z.string().optional(),
    status: z.enum(["pending", "processing", "completed", "cancelled", "pending_payment"]).default("pending"),
    paymentMethod: z.enum(["bank_transfer", "cash_on_delivery", "transfer", "cod"]).optional(),
    paymentStatus: z.enum(["pending", "paid", "failed"]).optional(),
    items: z.array(
      z.object({
        productId: z.string(),
        name: z.string().min(1),
        quantity: z.number().int().min(1),
        unitPrice: z.number().min(0)
      })
    ),
    customer: z.object({
      name: z.string().min(2),
      email: z.string().email(),
      phone: z.string().min(5),
      address: z.string().min(5),
      state: z.string().optional()
    }),
    notes: z.string().optional()
  })
});

export const updateOrderSchema = z.object({
  body: createOrderSchema.shape.body.partial()
});
