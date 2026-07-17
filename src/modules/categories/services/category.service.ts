import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { CategoryDocument } from "../models/category.model";
import { CategoryRepository } from "../repositories/category.repository";

export class CategoryService extends BaseTenantService<CategoryDocument> {
  constructor() {
    super(new CategoryRepository(), ["name","description","slug"]);
  }
}
