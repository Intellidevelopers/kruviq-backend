import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { AdminModuleService } from "../services/admin.service";

const service = new AdminModuleService();

export class AdminModuleController {
  summary = async (_req: Request, res: Response) => {
    const summary = await service.platformSummary();
    return successResponse(res, summary, "Platform summary fetched");
  };

  stores = async (req: Request, res: Response) => {
    const result = await service.listStores(Number(req.query.page ?? 1), Number(req.query.limit ?? 20));
    return successResponse(res, result.items, "Stores fetched", 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.pages
    });
  };
}
