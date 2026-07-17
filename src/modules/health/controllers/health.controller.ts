import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { HealthService } from "../services/health.service";

const health = new HealthService();

export class HealthController {
  api = (_req: Request, res: Response) => successResponse(res, health.api(), "API healthy");

  database = (_req: Request, res: Response) => {
    const result = health.database();
    return successResponse(res, result, result.healthy ? "Database healthy" : "Database unavailable", result.healthy ? 200 : 503);
  };

  redis = async (_req: Request, res: Response) => successResponse(res, await health.redis(), "Redis healthy");
}
