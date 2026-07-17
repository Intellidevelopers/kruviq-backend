import { BaseRepository } from "../../../common/repositories/base.repository";
import { ProductDocument, ProductModel } from "../models/product.model";

export class ProductRepository extends BaseRepository<ProductDocument> {
  constructor() {
    super(ProductModel);
  }
}
