import { BaseRepository } from "../../../common/repositories/base.repository";
import { DomainDocument, DomainModel } from "../models/domain.model";

export class DomainRepository extends BaseRepository<DomainDocument> {
  constructor() {
    super(DomainModel);
  }
}
