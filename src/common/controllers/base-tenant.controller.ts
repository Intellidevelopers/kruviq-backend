import { Request, Response } from "express";
import { successResponse } from "../http/api-response";
import { PaginationInput } from "../repositories/base.repository";
import { BaseTenantService, TenantOwned } from "../services/base-tenant.service";

interface StoreContextProvider {
  ownerStoreIds(ownerId: string): Promise<unknown[]>;
}

export class BaseTenantController<T extends TenantOwned> {
  constructor(
    private readonly service: BaseTenantService<T>,
    private readonly storeContext: StoreContextProvider
  ) {}

  list = async (req: Request, res: Response) => {
    console.log('BaseTenantController.list: req.query: ', req.query);
    const storeIds = await this.resolveStoreIds(req);
    console.log('BaseTenantController.list: storeIds: ', storeIds);
    const result = await this.service.list(storeIds, req.query as PaginationInput);
    console.log('BaseTenantController.list: result: ', result);
    return successResponse(res, result.items, "Fetched successfully", 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.pages
    });
  };

  create = async (req: Request, res: Response) => {
    const storeId = req.body.storeId ?? req.actor?.storeId ?? req.tenant?.storeId;
    const item = await this.service.create(String(storeId), req.body);
    return successResponse(res, item, "Created successfully", 201);
  };

  update = async (req: Request, res: Response) => {
    const storeIds = await this.resolveStoreIds(req);
    const item = await this.service.update(storeIds, req.params.id, req.body);
    return successResponse(res, item, "Updated successfully");
  };

  remove = async (req: Request, res: Response) => {
    const storeIds = await this.resolveStoreIds(req);
    await this.service.remove(storeIds, req.params.id);
    return successResponse(res, null, "Deleted successfully");
  };

  private async resolveStoreIds(req: Request) {
    console.log('resolveStoreIds: req.actor: ', req.actor);
    console.log('resolveStoreIds: req.tenant: ', req.tenant);
    if (req.actor?.storeId) {
      console.log('resolveStoreIds: using req.actor.storeId: ', [req.actor.storeId]);
      return [req.actor.storeId];
    }
    if (req.tenant?.storeId) {
      console.log('resolveStoreIds: using req.tenant.storeId: ', [req.tenant.storeId]);
      return [req.tenant.storeId];
    }
    console.log('resolveStoreIds: calling ownerStoreIds for actor id: ', req.actor!.id);
    const stores = await this.storeContext.ownerStoreIds(req.actor!.id);
    console.log('resolveStoreIds: ownerStoreIds returned: ', stores);
    return stores.map(String);
  }
}
