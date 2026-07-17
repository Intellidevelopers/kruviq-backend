import { Schema, Types, model } from "mongoose";

export interface NotificationDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  title: string;
  message: string;
  channel: "email" | "in_app";
  readAt?: Date;
  status: "unread" | "read" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<NotificationDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    channel: { type: String, enum: ['email', 'in_app'], required: true, index: true },
    readAt: Date,
    status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread', index: true }
  },
  { timestamps: true }
);

notificationSchema.index({ storeId: 1, createdAt: -1 });
export const NotificationModel = model<NotificationDocument>("Notification", notificationSchema);
