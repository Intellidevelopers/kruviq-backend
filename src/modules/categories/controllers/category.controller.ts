import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { CategoryDocument } from "../models/category.model";
import { CategoryService } from "../services/category.service";

export class CategoryController extends BaseTenantController<CategoryDocument> {
  constructor() {
    super(new CategoryService(), new StoreRepository());
  }
}
