import { Router } from "express";
import { z } from "zod";
import { Permissions } from "../../constants/roles";
import { createCrudRouter } from "../shared/crud-factory";
import { getGenericModel } from "./generic.model";

const genericCreateSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    status: z.string().optional(),
    payload: z.record(z.unknown()).default({})
  })
});

const genericUpdateSchema = genericCreateSchema.partial();

const modulePermissions: Record<string, string> = {
  categories: Permissions.MANAGE_PRODUCTS,
  customers: Permissions.MANAGE_CUSTOMERS,
  inventory: Permissions.MANAGE_PRODUCTS,
  analytics: Permissions.READ_DASHBOARD,
  subscriptions: Permissions.MANAGE_SETTINGS,
  discounts: Permissions.MANAGE_PRODUCTS,
  themes: Permissions.MANAGE_STORE,
  notifications: Permissions.READ_DASHBOARD,
  reports: Permissions.READ_DASHBOARD,
  payments: Permissions.MANAGE_SETTINGS,
  domains: Permissions.MANAGE_STORE,
  search: Permissions.READ_DASHBOARD,
  uploads: Permissions.MANAGE_STORE,
  settings: Permissions.MANAGE_SETTINGS,
  dashboard: Permissions.READ_DASHBOARD,
  admin: Permissions.MANAGE_PLATFORM,
  emails: Permissions.MANAGE_SETTINGS
};

export function genericModuleRouter(moduleName: string) {
  const modelName = moduleName
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  return createCrudRouter(getGenericModel(modelName), genericCreateSchema, genericUpdateSchema, modulePermissions[moduleName] ?? Permissions.READ_DASHBOARD);
}

export const genericRouters = Router();
