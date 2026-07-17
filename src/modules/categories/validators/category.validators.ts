import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createCategorySchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().min(1).optional(),
    image: z.string().min(1).optional(),
    parentId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
    status: z.enum(['active', 'inactive', 'archived']).default('active')
  })
});

export const updateCategorySchema = z.object({
  body: createCategorySchema.shape.body.partial()
});
