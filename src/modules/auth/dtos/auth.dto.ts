import { z } from "zod";
import { loginSchema, signupSchema } from "../validators/auth.validators";

export type SignupDto = z.infer<typeof signupSchema>["body"];
export type LoginDto = z.infer<typeof loginSchema>["body"];
