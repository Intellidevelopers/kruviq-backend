import { z } from "zod";
import { createOrderSchema, updateOrderSchema } from "../validators/order.validators";

export type CreateOrderDto = z.infer<typeof createOrderSchema>["body"];
export type UpdateOrderDto = z.infer<typeof updateOrderSchema>["body"];
