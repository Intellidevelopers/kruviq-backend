import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { NotificationDocument } from "../models/notification.model";
import { NotificationRepository } from "../repositories/notification.repository";

export class NotificationService extends BaseTenantService<NotificationDocument> {
  constructor() {
    super(new NotificationRepository(), ["title","message","channel"]);
  }
}
