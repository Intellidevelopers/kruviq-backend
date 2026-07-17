import { z } from "zod";
import { createPaymentSchema, updatePaymentSchema } from "../validators/payment.validators";

export type CreatePaymentDto = z.infer<typeof createPaymentSchema>["body"];
export type UpdatePaymentDto = z.infer<typeof updatePaymentSchema>["body"];
