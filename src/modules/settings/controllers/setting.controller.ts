import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { SettingDocument } from "../models/setting.model";
import { SettingService } from "../services/setting.service";

export class SettingController extends BaseTenantController<SettingDocument> {
  constructor() {
    super(new SettingService(), new StoreRepository());
  }
}
