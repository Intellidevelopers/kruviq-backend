import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { SettingDocument } from "../models/setting.model";
import { SettingRepository } from "../repositories/setting.repository";

export class SettingService extends BaseTenantService<SettingDocument> {
  constructor() {
    super(new SettingRepository(), ["key","group"]);
  }
}
