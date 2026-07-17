import { z } from "zod";
import { createThemeSchema, updateThemeSchema } from "../validators/theme.validators";

export type CreateThemeDto = z.infer<typeof createThemeSchema>["body"];
export type UpdateThemeDto = z.infer<typeof updateThemeSchema>["body"];
