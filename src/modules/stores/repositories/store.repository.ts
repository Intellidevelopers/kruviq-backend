import { BaseRepository } from "../../../common/repositories/base.repository";
import { StoreDocument, StoreModel } from "../models/store.model";

export class StoreRepository extends BaseRepository<StoreDocument> {
  constructor() {
    super(StoreModel);
  }

  async ownerStoreIds(ownerId: string) {
    const stores = await StoreModel.find({ ownerId }).select("_id").lean();
    return stores.map((store) => store._id);
  }
}
