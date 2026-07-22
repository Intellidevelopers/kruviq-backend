import { Request, Response, NextFunction } from "express";
import { successResponse } from "../http/api-response";
import { PaginationInput } from "../repositories/base.repository";
import { BaseTenantService, TenantOwned } from "../services/base-tenant.service";
import { asyncHandler } from "../utils/async-handler";

interface StoreContextProvider {
  ownerStoreIds(ownerId: string): Promise<unknown[]>;
}

export class BaseTenantController<T extends TenantOwned> {
  constructor(
    private readonly service: BaseTenantService<T>,
    private readonly storeContext: StoreContextProvider
  ) {}

  list = asyncHandler(async (req: Request, res: Response) => {
    const storeIds = await this.resolveStoreIds(req);
    const result = await this.service.list(storeIds, req.query as PaginationInput);
    return successResponse(res, result.items, "Fetched successfully", 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.pages
    });
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const storeId = req.body.storeId ?? req.actor?.storeId ?? req.tenant?.storeId;
    const item = await this.service.create(String(storeId), req.body);
    return successResponse(res, item, "Created successfully", 201);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const storeIds = await this.resolveStoreIds(req);
    const item = await this.service.update(storeIds, req.params.id, req.body);
    return successResponse(res, item, "Updated successfully");
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    const storeIds = await this.resolveStoreIds(req);
    await this.service.remove(storeIds, req.params.id);
    return successResponse(res, null, "Deleted successfully");
  });

  private async resolveStoreIds(req: Request) {
    if (req.actor?.storeId) {
      return [req.actor.storeId];
    }
    if (req.tenant?.storeId) {
      return [req.tenant.storeId];
    }
    const stores = await this.storeContext.ownerStoreIds(req.actor!.id);
    return stores.map(String);
  }
}
