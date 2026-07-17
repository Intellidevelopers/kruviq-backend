import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createCustomerSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
    address: z.string().min(1),
    status: z.enum(['active', 'blocked']).default('active')
  })
});

export const updateCustomerSchema = z.object({
  body: createCustomerSchema.shape.body.partial()
});
