import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createSubscriptionSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    plan: z.enum(['free', 'starter', 'business', 'premium', 'growth', 'scale']),
    status: z.enum(['active', 'past_due', 'cancelled']).default('active'),
    renewsAt: z.coerce.date().optional(),
    usage: z.record(z.unknown()).default({})
  })
});

export const updateSubscriptionSchema = z.object({
  body: createSubscriptionSchema.shape.body.partial()
});
