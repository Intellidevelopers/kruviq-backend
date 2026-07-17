import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createNotificationSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    title: z.string().min(1),
    message: z.string().min(1),
    channel: z.enum(['email', 'in_app']),
    readAt: z.coerce.date().optional(),
    status: z.enum(['unread', 'read', 'archived']).default('unread')
  })
});

export const updateNotificationSchema = z.object({
  body: createNotificationSchema.shape.body.partial()
});
