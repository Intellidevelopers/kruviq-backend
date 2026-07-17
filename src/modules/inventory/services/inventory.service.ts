import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { InventoryItemDocument } from "../models/inventory.model";
import { InventoryItemRepository } from "../repositories/inventory.repository";

export class InventoryItemService extends BaseTenantService<InventoryItemDocument> {
  constructor() {
    super(new InventoryItemRepository(), ["sku","status"]);
  }
}
