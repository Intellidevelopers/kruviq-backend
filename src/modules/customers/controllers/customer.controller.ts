import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { CustomerDocument } from "../models/customer.model";
import { CustomerService } from "../services/customer.service";

export class CustomerController extends BaseTenantController<CustomerDocument> {
  constructor() {
    super(new CustomerService(), new StoreRepository());
  }
}
