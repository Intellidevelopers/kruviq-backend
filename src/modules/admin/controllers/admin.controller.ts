import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { AdminModuleService } from "../services/admin.service";
import { AppError } from "../../../common/errors/app-error";

const service = new AdminModuleService();

export class AdminModuleController {
  summary = async (_req: Request, res: Response) => {
    const summary = await service.platformSummary();
    return successResponse(res, summary, "Platform summary fetched");
  };

  stores = async (req: Request, res: Response) => {
    const result = await service.listStores(
      Number(req.query.page ?? 1), 
      Number(req.query.limit ?? 20),
      req.query.search as string
    );
    return successResponse(res, result.items, "Stores fetched", 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.pages
    });
  };

  updateStoreStatus = async (req: Request, res: Response) => {
    const store = await service.updateStoreStatus(
      req.params.id,
      req.body.status as "active" | "suspended"
    );
    return successResponse(res, store, "Store status updated");
  };

  deleteStore = async (req: Request, res: Response) => {
    await service.deleteStore(req.params.id);
    return successResponse(res, null, "Store deleted");
  };

  users = async (req: Request, res: Response) => {
    const result = await service.listUsers(
      Number(req.query.page ?? 1), 
      Number(req.query.limit ?? 20),
      req.query.search as string
    );
    return successResponse(res, result.items, "Users fetched", 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.pages
    });
  };

  updateUserRole = async (req: Request, res: Response) => {
    const user = await service.updateUserRole(
      req.params.id,
      req.body.role as string
    );
    return successResponse(res, user, "User role updated");
  };

  deleteUser = async (req: Request, res: Response) => {
    await service.deleteUser(req.params.id);
    return successResponse(res, null, "User deleted");
  };

  subscriptions = async (req: Request, res: Response) => {
    const result = await service.listSubscriptions(
      Number(req.query.page ?? 1), 
      Number(req.query.limit ?? 20),
      req.query.search as string
    );
    return successResponse(res, result.items, "Subscriptions fetched", 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.pages
    });
  };

  updateSubscription = async (req: Request, res: Response) => {
    const subscription = await service.updateSubscription(
      req.params.id,
      req.body
    );
    return successResponse(res, subscription, "Subscription updated");
  };

  orders = async (req: Request, res: Response) => {
    const result = await service.listOrders(
      Number(req.query.page ?? 1), 
      Number(req.query.limit ?? 20),
      req.query.search as string
    );
    return successResponse(res, result.items, "Orders fetched", 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pages: result.pages
    });
  };
}
