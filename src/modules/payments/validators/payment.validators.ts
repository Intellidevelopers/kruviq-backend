import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createPaymentSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    provider: z.string().min(1),
    reference: z.string().min(1),
    amount: z.number().min(0),
    currency: z.string().min(1),
    status: z.enum(['pending', 'successful', 'failed', 'refunded']).default('pending')
  })
});

export const updatePaymentSchema = z.object({
  body: createPaymentSchema.shape.body.partial()
});
