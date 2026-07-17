import { BaseRepository } from "../../../common/repositories/base.repository";
import { InventoryItemDocument, InventoryItemModel } from "../models/inventory.model";

export class InventoryItemRepository extends BaseRepository<InventoryItemDocument> {
  constructor() {
    super(InventoryItemModel);
  }
}
