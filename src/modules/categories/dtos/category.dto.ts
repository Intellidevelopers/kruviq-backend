import { z } from "zod";
import { createCategorySchema, updateCategorySchema } from "../validators/category.validators";

export type CreateCategoryDto = z.infer<typeof createCategorySchema>["body"];
export type UpdateCategoryDto = z.infer<typeof updateCategorySchema>["body"];
