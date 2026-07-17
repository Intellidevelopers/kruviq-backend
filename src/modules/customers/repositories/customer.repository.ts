import { BaseRepository } from "../../../common/repositories/base.repository";
import { CustomerDocument, CustomerModel } from "../models/customer.model";

export class CustomerRepository extends BaseRepository<CustomerDocument> {
  constructor() {
    super(CustomerModel);
  }
}
