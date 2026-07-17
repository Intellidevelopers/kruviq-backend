import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createDiscountSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    code: z.string().min(1),
    kind: z.enum(['percentage', 'fixed']),
    value: z.number().min(0),
    startsAt: z.coerce.date().optional(),
    endsAt: z.coerce.date().optional(),
    status: z.enum(['active', 'inactive', 'archived']).default('active')
  })
});

export const updateDiscountSchema = z.object({
  body: createDiscountSchema.shape.body.partial()
});
