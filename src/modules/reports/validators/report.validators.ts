import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createReportSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    name: z.string().min(1),
    kind: z.enum(['orders', 'customers', 'inventory', 'analytics']),
    status: z.enum(['queued', 'processing', 'completed', 'failed']).default('queued'),
    fileUrl: z.string().min(1).optional(),
    filters: z.record(z.unknown()).default({})
  })
});

export const updateReportSchema = z.object({
  body: createReportSchema.shape.body.partial()
});
