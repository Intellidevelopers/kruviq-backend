import { NextFunction, Request, Response } from "express";
import { AppError } from "../common/errors/app-error";
import { env, apiHosts } from "../config/env";
import { StoreModel } from "../modules/stores/models/store.model";
import { asyncHandler } from "../common/utils/async-handler";
import { logger } from "../utils/logger";

export const tenantMiddleware = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const host = req.hostname.toLowerCase();
  logger.info(`Tenant middleware: handling host ${host}`);
  const root = env.STORE_ROOT_DOMAIN.toLowerCase();
  const isApiHost = host.startsWith("api.") || apiHosts.includes(host);

  if (isApiHost) {
    logger.info(`Tenant middleware: ${host} is an API host, skipping tenant lookup`);
    return next();
  }

  const query = host.endsWith(`.${root}`)
    ? { subdomain: host.replace(`.${root}`, "") }
    : { "domains.hostname": host, "domains.verified": true };

  const store = await StoreModel.findOne({ ...query, status: "active" }).select("_id ownerId subdomain domains subscription.plan").lean();
  if (!store) {
    throw new AppError(404, "TENANT_NOT_FOUND", "Store tenant could not be resolved");
  }

  req.tenant = {
    storeId: String(store._id),
    ownerId: store.ownerId,
    subdomain: store.subdomain,
    customDomain: store.domains?.find((domain) => domain.hostname === host)?.hostname,
    subscriptionPlan: store.subscription?.plan ?? "free"
  };
  next();
});
