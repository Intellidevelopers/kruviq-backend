import { z } from "zod";
import { createInventoryItemSchema, updateInventoryItemSchema } from "../validators/inventory.validators";

export type CreateInventoryItemDto = z.infer<typeof createInventoryItemSchema>["body"];
export type UpdateInventoryItemDto = z.infer<typeof updateInventoryItemSchema>["body"];
