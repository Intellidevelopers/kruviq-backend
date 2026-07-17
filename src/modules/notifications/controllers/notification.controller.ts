import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { NotificationDocument } from "../models/notification.model";
import { NotificationService } from "../services/notification.service";

export class NotificationController extends BaseTenantController<NotificationDocument> {
  constructor() {
    super(new NotificationService(), new StoreRepository());
  }
}
