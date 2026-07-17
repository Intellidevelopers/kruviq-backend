import { BaseRepository } from "../../../common/repositories/base.repository";
import { PaymentDocument, PaymentModel } from "../models/payment.model";

export class PaymentRepository extends BaseRepository<PaymentDocument> {
  constructor() {
    super(PaymentModel);
  }
}
