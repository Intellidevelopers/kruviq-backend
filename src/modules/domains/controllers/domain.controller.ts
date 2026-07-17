import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { DomainDocument } from "../models/domain.model";
import { DomainService } from "../services/domain.service";

export class DomainController extends BaseTenantController<DomainDocument> {
  constructor() {
    super(new DomainService(), new StoreRepository());
  }
}
