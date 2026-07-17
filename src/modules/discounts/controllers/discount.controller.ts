import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { DiscountDocument } from "../models/discount.model";
import { DiscountService } from "../services/discount.service";

export class DiscountController extends BaseTenantController<DiscountDocument> {
  constructor() {
    super(new DiscountService(), new StoreRepository());
  }
}
