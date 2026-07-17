import { BaseRepository } from "../../../common/repositories/base.repository";
import { ReportDocument, ReportModel } from "../models/report.model";

export class ReportRepository extends BaseRepository<ReportDocument> {
  constructor() {
    super(ReportModel);
  }
}
