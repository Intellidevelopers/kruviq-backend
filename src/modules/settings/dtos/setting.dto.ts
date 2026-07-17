import { z } from "zod";
import { createSettingSchema, updateSettingSchema } from "../validators/setting.validators";

export type CreateSettingDto = z.infer<typeof createSettingSchema>["body"];
export type UpdateSettingDto = z.infer<typeof updateSettingSchema>["body"];
