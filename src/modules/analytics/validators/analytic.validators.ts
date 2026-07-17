import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createAnalyticsEventSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    metric: z.enum(['store_views', 'visitors', 'revenue', 'products_sold', 'conversion_rate', 'orders', 'whatsapp_clicks']),
    value: z.number().min(0),
    period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
    metadata: z.record(z.unknown()).default({})
  })
});

export const updateAnalyticsEventSchema = z.object({
  body: createAnalyticsEventSchema.shape.body.partial()
});
