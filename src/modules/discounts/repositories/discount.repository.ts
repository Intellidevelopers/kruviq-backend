import { BaseRepository } from "../../../common/repositories/base.repository";
import { DiscountDocument, DiscountModel } from "../models/discount.model";

export class DiscountRepository extends BaseRepository<DiscountDocument> {
  constructor() {
    super(DiscountModel);
  }
}
