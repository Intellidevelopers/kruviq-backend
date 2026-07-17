import { z } from "zod";
import { createDomainSchema, updateDomainSchema } from "../validators/domain.validators";

export type CreateDomainDto = z.infer<typeof createDomainSchema>["body"];
export type UpdateDomainDto = z.infer<typeof updateDomainSchema>["body"];
