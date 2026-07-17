import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { PaymentDocument } from "../models/payment.model";
import { PaymentService } from "../services/payment.service";

export class PaymentController extends BaseTenantController<PaymentDocument> {
  constructor() {
    super(new PaymentService(), new StoreRepository());
  }
}
