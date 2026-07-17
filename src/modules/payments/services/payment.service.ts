import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { PaymentDocument } from "../models/payment.model";
import { PaymentRepository } from "../repositories/payment.repository";

export class PaymentService extends BaseTenantService<PaymentDocument> {
  constructor() {
    super(new PaymentRepository(), ["provider","reference","status"]);
  }
}
