import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { SearchModuleService } from "../services/search.service";

const service = new SearchModuleService();
const stores = new StoreRepository();

export class SearchModuleController {
  search = async (req: Request, res: Response) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : (await stores.ownerStoreIds(req.actor!.id)).map(String);
    const result = await service.search(storeIds, String(req.query.q ?? ""), String(req.query.type ?? "all"), Number(req.query.limit ?? 20));
    return successResponse(res, result, "Search completed");
  };
}
