import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createSettingSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    key: z.string().min(1),
    value: z.record(z.unknown()).default({}),
    group: z.string().min(1),
    isSecret: z.boolean().default(false)
  })
});

export const updateSettingSchema = z.object({
  body: createSettingSchema.shape.body.partial()
});
