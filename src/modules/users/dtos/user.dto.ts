import { z } from "zod";
import { changePasswordSchema, updateProfileSchema } from "../validators/user.validators";

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>["body"];
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>["body"];
