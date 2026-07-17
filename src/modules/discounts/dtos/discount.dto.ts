import { z } from "zod";
import { createDiscountSchema, updateDiscountSchema } from "../validators/discount.validators";

export type CreateDiscountDto = z.infer<typeof createDiscountSchema>["body"];
export type UpdateDiscountDto = z.infer<typeof updateDiscountSchema>["body"];
