import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { ThemeDocument } from "../models/theme.model";
import { ThemeService } from "../services/theme.service";

export class ThemeController extends BaseTenantController<ThemeDocument> {
  constructor() {
    super(new ThemeService(), new StoreRepository());
  }
}
