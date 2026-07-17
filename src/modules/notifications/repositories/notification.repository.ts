import { BaseRepository } from "../../../common/repositories/base.repository";
import { NotificationDocument, NotificationModel } from "../models/notification.model";

export class NotificationRepository extends BaseRepository<NotificationDocument> {
  constructor() {
    super(NotificationModel);
  }
}
