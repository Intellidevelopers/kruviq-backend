import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { DiscountDocument } from "../models/discount.model";
import { DiscountRepository } from "../repositories/discount.repository";

export class DiscountService extends BaseTenantService<DiscountDocument> {
  constructor() {
    super(new DiscountRepository(), ["code","status"]);
  }
}
