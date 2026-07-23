import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { StoreService } from "../services/store.service";

const stores = new StoreService();

export class StoreController {
  me = async (req: Request, res: Response) => {
    const store = await stores.me(req.actor!.id);
    return successResponse(res, store, store ? "Store fetched" : "No store found");
  };

  create = async (req: Request, res: Response) => {
    const store = await stores.create(req.actor!.id, req.body);
    return successResponse(res, store, "Store created", 201);
  };

  setupDomain = async (req: Request, res: Response) => {
    const store = await stores.setupDomain(req.actor!.id, req.params.id, req.body.subdomain);
    return successResponse(res, store, "Domain setup completed");
  };

  update = async (req: Request, res: Response) => {
    const store = await stores.update(req.actor!.id, req.params.id, req.body);
    return successResponse(res, store, "Store updated");
  };

  updateAvailability = async (req: Request, res: Response) => {
    const store = await stores.updateAvailability(req.actor!.id, req.params.id, req.body.isOpen);
    return successResponse(res, store, req.body.isOpen ? "Store opened" : "Store closed");
  };

  addDomain = async (req: Request, res: Response) => {
    const store = await stores.addDomain(req.actor!.id, req.params.id, req.body.hostname);
    return successResponse(res, store, "Domain verification started");
  };

  deleteDomain = async (req: Request, res: Response) => {
    const store = await stores.deleteDomain(req.actor!.id, req.params.id, req.params.hostname);
    return successResponse(res, store, "Domain removed");
  };

  dashboardGate = async (req: Request, res: Response) => {
    const store = await stores.dashboardGate(req.actor!.id, req.params.id);
    return successResponse(res, store, "Dashboard access granted");
  };

  delete = async (req: Request, res: Response) => {
    const result = await stores.delete(req.actor!.id, req.params.id);
    return successResponse(res, result, "Store deleted successfully");
  };
}
