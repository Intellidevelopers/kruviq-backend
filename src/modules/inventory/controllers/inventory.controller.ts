import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { InventoryItemDocument } from "../models/inventory.model";
import { InventoryItemService } from "../services/inventory.service";

export class InventoryItemController extends BaseTenantController<InventoryItemDocument> {
  constructor() {
    super(new InventoryItemService(), new StoreRepository());
  }
}
