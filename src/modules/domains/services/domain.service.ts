import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { DomainDocument } from "../models/domain.model";
import { DomainRepository } from "../repositories/domain.repository";

export class DomainService extends BaseTenantService<DomainDocument> {
  constructor() {
    super(new DomainRepository(), ["hostname","status"]);
  }
}
