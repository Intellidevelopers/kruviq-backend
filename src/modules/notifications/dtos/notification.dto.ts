import { z } from "zod";
import { createNotificationSchema, updateNotificationSchema } from "../validators/notification.validators";

export type CreateNotificationDto = z.infer<typeof createNotificationSchema>["body"];
export type UpdateNotificationDto = z.infer<typeof updateNotificationSchema>["body"];
