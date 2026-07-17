import { z } from "zod";
import { createProductSchema, updateProductSchema } from "../validators/product.validators";

export type CreateProductDto = z.infer<typeof createProductSchema>["body"];
export type UpdateProductDto = z.infer<typeof updateProductSchema>["body"];
