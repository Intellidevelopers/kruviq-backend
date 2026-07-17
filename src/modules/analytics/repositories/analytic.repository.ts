import { BaseRepository } from "../../../common/repositories/base.repository";
import { AnalyticsEventDocument, AnalyticsEventModel } from "../models/analytic.model";

export class AnalyticsEventRepository extends BaseRepository<AnalyticsEventDocument> {
  constructor() {
    super(AnalyticsEventModel);
  }
}
