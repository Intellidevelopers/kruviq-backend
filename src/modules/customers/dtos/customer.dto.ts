import { z } from "zod";
import { createCustomerSchema, updateCustomerSchema } from "../validators/customer.validators";

export type CreateCustomerDto = z.infer<typeof createCustomerSchema>["body"];
export type UpdateCustomerDto = z.infer<typeof updateCustomerSchema>["body"];
