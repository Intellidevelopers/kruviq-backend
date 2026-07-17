import { z } from "zod";
import { addDomainSchema, createStoreSchema, updateStoreSchema } from "../validators/store.validators";

export type CreateStoreDto = z.infer<typeof createStoreSchema>["body"];
export type UpdateStoreDto = z.infer<typeof updateStoreSchema>["body"];
export type AddDomainDto = z.infer<typeof addDomainSchema>["body"];
