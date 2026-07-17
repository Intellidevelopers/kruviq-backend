import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { ThemeDocument } from "../models/theme.model";
import { ThemeRepository } from "../repositories/theme.repository";

export class ThemeService extends BaseTenantService<ThemeDocument> {
  constructor() {
    super(new ThemeRepository(), ["name","status"]);
  }
}
