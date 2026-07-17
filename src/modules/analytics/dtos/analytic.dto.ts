import { z } from "zod";
import { createAnalyticsEventSchema, updateAnalyticsEventSchema } from "../validators/analytic.validators";

export type CreateAnalyticsEventDto = z.infer<typeof createAnalyticsEventSchema>["body"];
export type UpdateAnalyticsEventDto = z.infer<typeof updateAnalyticsEventSchema>["body"];
