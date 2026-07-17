import { BaseRepository } from "../../../common/repositories/base.repository";
import { CategoryDocument, CategoryModel } from "../models/category.model";

export class CategoryRepository extends BaseRepository<CategoryDocument> {
  constructor() {
    super(CategoryModel);
  }
}
