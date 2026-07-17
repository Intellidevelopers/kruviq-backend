import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { CustomerDocument } from "../models/customer.model";
import { CustomerRepository } from "../repositories/customer.repository";

export class CustomerService extends BaseTenantService<CustomerDocument> {
  constructor() {
    super(new CustomerRepository(), ["name","email","phone"]);
  }
}
