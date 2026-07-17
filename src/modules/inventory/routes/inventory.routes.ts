import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { InventoryItemController } from "../controllers/inventory.controller";
import { createInventoryItemSchema, updateInventoryItemSchema } from "../validators/inventory.validators";

export const inventoryItemRouter = buildTenantCrudRoutes(
  new InventoryItemController(),
  Permissions.MANAGE_PRODUCTS,
  createInventoryItemSchema,
  updateInventoryItemSchema
);
