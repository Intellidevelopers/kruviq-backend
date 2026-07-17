import { z } from "zod";
import { createSubscriptionSchema, updateSubscriptionSchema } from "../validators/subscription.validators";

export type CreateSubscriptionDto = z.infer<typeof createSubscriptionSchema>["body"];
export type UpdateSubscriptionDto = z.infer<typeof updateSubscriptionSchema>["body"];
