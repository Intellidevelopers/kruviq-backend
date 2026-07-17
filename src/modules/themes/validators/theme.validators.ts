import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createThemeSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    name: z.string().min(1),
    primaryColor: z.string().min(1),
    secondaryColor: z.string().min(1),
    fontFamily: z.string().min(1),
    settings: z.record(z.unknown()).default({}),
    status: z.enum(['active', 'inactive', 'archived']).default('active')
  })
});

export const updateThemeSchema = z.object({
  body: createThemeSchema.shape.body.partial()
});
