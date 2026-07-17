import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { DashboardModuleService } from "../services/dashboard.service";

const service = new DashboardModuleService();
const stores = new StoreRepository();

export class DashboardModuleController {
  summary = async (req: Request, res: Response) => {
    const storeIds = req.actor?.storeId ? [req.actor.storeId] : (await stores.ownerStoreIds(req.actor!.id)).map(String);
    const summary = await service.summary(storeIds);
    return successResponse(res, summary, "Dashboard summary fetched");
  };
}
