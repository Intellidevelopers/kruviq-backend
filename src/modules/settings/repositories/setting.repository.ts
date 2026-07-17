import { BaseRepository } from "../../../common/repositories/base.repository";
import { SettingDocument, SettingModel } from "../models/setting.model";

export class SettingRepository extends BaseRepository<SettingDocument> {
  constructor() {
    super(SettingModel);
  }
}
