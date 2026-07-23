import { BaseRepository } from "../../../common/repositories/base.repository";
import { InvoiceDocument, InvoiceModel } from "../models/invoice.model";

export class InvoiceRepository extends BaseRepository<InvoiceDocument> {
  constructor() {
    super(InvoiceModel);
  }
}
