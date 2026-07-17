import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const modulesRoot = path.join(root, "src", "modules");

const modules = [
  {
    name: "categories",
    model: "Category",
    permission: "MANAGE_PRODUCTS",
    fields: {
      name: "string",
      slug: "string",
      description: "string?",
      image: "string?",
      parentId: "objectId?",
      status: "status"
    },
    searchable: ["name", "description", "slug"]
  },
  {
    name: "customers",
    model: "Customer",
    permission: "MANAGE_CUSTOMERS",
    fields: {
      name: "string",
      email: "email",
      phone: "string",
      address: "string",
      status: "customerStatus"
    },
    searchable: ["name", "email", "phone"]
  },
  {
    name: "inventory",
    model: "InventoryItem",
    permission: "MANAGE_PRODUCTS",
    fields: {
      productId: "objectId",
      sku: "string",
      quantity: "number",
      lowStockThreshold: "number",
      reservedQuantity: "number",
      status: "inventoryStatus"
    },
    searchable: ["sku", "status"]
  },
  {
    name: "analytics",
    model: "AnalyticsEvent",
    permission: "READ_DASHBOARD",
    fields: {
      metric: "analyticsMetric",
      value: "number",
      period: "analyticsPeriod",
      metadata: "mixed"
    },
    searchable: ["metric", "period"]
  },
  {
    name: "subscriptions",
    model: "Subscription",
    permission: "MANAGE_SETTINGS",
    fields: {
      plan: "plan",
      status: "subscriptionStatus",
      renewsAt: "date?",
      usage: "mixed"
    },
    searchable: ["plan", "status"]
  },
  {
    name: "discounts",
    model: "Discount",
    permission: "MANAGE_PRODUCTS",
    fields: {
      code: "string",
      kind: "discountKind",
      value: "number",
      startsAt: "date?",
      endsAt: "date?",
      status: "status"
    },
    searchable: ["code", "status"]
  },
  {
    name: "themes",
    model: "Theme",
    permission: "MANAGE_STORE",
    fields: {
      name: "string",
      primaryColor: "string",
      secondaryColor: "string",
      fontFamily: "string",
      settings: "mixed",
      status: "status"
    },
    searchable: ["name", "status"]
  },
  {
    name: "notifications",
    model: "Notification",
    permission: "READ_DASHBOARD",
    fields: {
      title: "string",
      message: "string",
      channel: "notificationChannel",
      readAt: "date?",
      status: "notificationStatus"
    },
    searchable: ["title", "message", "channel"]
  },
  {
    name: "reports",
    model: "Report",
    permission: "READ_DASHBOARD",
    fields: {
      name: "string",
      kind: "reportKind",
      status: "reportStatus",
      fileUrl: "string?",
      filters: "mixed"
    },
    searchable: ["name", "kind", "status"]
  },
  {
    name: "payments",
    model: "Payment",
    permission: "MANAGE_SETTINGS",
    fields: {
      provider: "string",
      reference: "string",
      amount: "number",
      currency: "string",
      status: "paymentStatus"
    },
    searchable: ["provider", "reference", "status"]
  },
  {
    name: "domains",
    model: "Domain",
    permission: "MANAGE_STORE",
    fields: {
      hostname: "string",
      verified: "boolean",
      sslStatus: "sslStatus",
      dnsVerificationToken: "string",
      status: "status"
    },
    searchable: ["hostname", "status"]
  },
  {
    name: "settings",
    model: "Setting",
    permission: "MANAGE_SETTINGS",
    fields: {
      key: "string",
      value: "mixed",
      group: "string",
      isSecret: "boolean"
    },
    searchable: ["key", "group"]
  }
];

const endpointOnly = [
  { name: "search", permission: "READ_DASHBOARD" },
  { name: "dashboard", permission: "READ_DASHBOARD" },
  { name: "admin", permission: "MANAGE_PLATFORM" },
  { name: "emails", permission: "MANAGE_SETTINGS" },
  { name: "uploads", permission: "MANAGE_STORE" }
];

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function write(filePath, content) {
  ensureDir(filePath);
  fs.writeFileSync(filePath, `${content.trim()}\n`);
}

function pascal(name) {
  return name
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function singular(module) {
  const explicit = {
    categories: "category",
    inventory: "inventory",
    analytics: "analytics",
    settings: "setting"
  };
  if (explicit[module.name]) {
    return explicit[module.name];
  }
  return module.name.endsWith("ies") ? `${module.name.slice(0, -3)}y` : module.name.endsWith("s") ? module.name.slice(0, -1) : module.name;
}

const tsField = {
  string: "string",
  "string?": "string",
  email: "string",
  number: "number",
  boolean: "boolean",
  "date?": "Date",
  mixed: "Record<string, unknown>",
  objectId: "Types.ObjectId",
  "objectId?": "Types.ObjectId",
  status: '"active" | "inactive" | "archived"',
  customerStatus: '"active" | "blocked"',
  inventoryStatus: '"in_stock" | "low_stock" | "out_of_stock"',
  analyticsMetric: '"store_views" | "visitors" | "revenue" | "products_sold" | "conversion_rate" | "orders" | "whatsapp_clicks"',
  analyticsPeriod: '"daily" | "weekly" | "monthly" | "yearly"',
  plan: '"free" | "starter" | "business" | "premium"',
  subscriptionStatus: '"active" | "past_due" | "cancelled"',
  discountKind: '"percentage" | "fixed"',
  notificationChannel: '"email" | "in_app"',
  notificationStatus: '"unread" | "read" | "archived"',
  reportKind: '"orders" | "customers" | "inventory" | "analytics"',
  reportStatus: '"queued" | "processing" | "completed" | "failed"',
  paymentStatus: '"pending" | "successful" | "failed" | "refunded"',
  sslStatus: '"pending" | "active" | "failed"'
};

const mongooseField = {
  string: "{ type: String, required: true, trim: true }",
  "string?": "{ type: String, trim: true }",
  email: "{ type: String, required: true, lowercase: true, trim: true, index: true }",
  number: "{ type: Number, required: true, min: 0 }",
  boolean: "{ type: Boolean, default: false }",
  "date?": "Date",
  mixed: "{ type: Schema.Types.Mixed, default: {} }",
  objectId: "{ type: Schema.Types.ObjectId, required: true, index: true }",
  "objectId?": "{ type: Schema.Types.ObjectId, index: true }",
  status: "{ type: String, enum: ['active', 'inactive', 'archived'], default: 'active', index: true }",
  customerStatus: "{ type: String, enum: ['active', 'blocked'], default: 'active', index: true }",
  inventoryStatus: "{ type: String, enum: ['in_stock', 'low_stock', 'out_of_stock'], default: 'in_stock', index: true }",
  analyticsMetric: "{ type: String, enum: ['store_views', 'visitors', 'revenue', 'products_sold', 'conversion_rate', 'orders', 'whatsapp_clicks'], required: true, index: true }",
  analyticsPeriod: "{ type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'], required: true, index: true }",
  plan: "{ type: String, enum: ['free', 'starter', 'business', 'premium'], required: true, index: true }",
  subscriptionStatus: "{ type: String, enum: ['active', 'past_due', 'cancelled'], default: 'active', index: true }",
  discountKind: "{ type: String, enum: ['percentage', 'fixed'], required: true }",
  notificationChannel: "{ type: String, enum: ['email', 'in_app'], required: true, index: true }",
  notificationStatus: "{ type: String, enum: ['unread', 'read', 'archived'], default: 'unread', index: true }",
  reportKind: "{ type: String, enum: ['orders', 'customers', 'inventory', 'analytics'], required: true, index: true }",
  reportStatus: "{ type: String, enum: ['queued', 'processing', 'completed', 'failed'], default: 'queued', index: true }",
  paymentStatus: "{ type: String, enum: ['pending', 'successful', 'failed', 'refunded'], default: 'pending', index: true }",
  sslStatus: "{ type: String, enum: ['pending', 'active', 'failed'], default: 'pending', index: true }"
};

const zodField = {
  string: "z.string().min(1)",
  "string?": "z.string().min(1).optional()",
  email: "z.string().email()",
  number: "z.number().min(0)",
  boolean: "z.boolean().default(false)",
  "date?": "z.coerce.date().optional()",
  mixed: "z.record(z.unknown()).default({})",
  objectId: "z.string().regex(/^[a-f\\d]{24}$/i)",
  "objectId?": "z.string().regex(/^[a-f\\d]{24}$/i).optional()",
  status: "z.enum(['active', 'inactive', 'archived']).default('active')",
  customerStatus: "z.enum(['active', 'blocked']).default('active')",
  inventoryStatus: "z.enum(['in_stock', 'low_stock', 'out_of_stock']).default('in_stock')",
  analyticsMetric: "z.enum(['store_views', 'visitors', 'revenue', 'products_sold', 'conversion_rate', 'orders', 'whatsapp_clicks'])",
  analyticsPeriod: "z.enum(['daily', 'weekly', 'monthly', 'yearly'])",
  plan: "z.enum(['free', 'starter', 'business', 'premium'])",
  subscriptionStatus: "z.enum(['active', 'past_due', 'cancelled']).default('active')",
  discountKind: "z.enum(['percentage', 'fixed'])",
  notificationChannel: "z.enum(['email', 'in_app'])",
  notificationStatus: "z.enum(['unread', 'read', 'archived']).default('unread')",
  reportKind: "z.enum(['orders', 'customers', 'inventory', 'analytics'])",
  reportStatus: "z.enum(['queued', 'processing', 'completed', 'failed']).default('queued')",
  paymentStatus: "z.enum(['pending', 'successful', 'failed', 'refunded']).default('pending')",
  sslStatus: "z.enum(['pending', 'active', 'failed']).default('pending')"
};

for (const module of modules) {
  const className = module.model;
  const lowerClass = className.charAt(0).toLowerCase() + className.slice(1);
  const base = path.join(modulesRoot, module.name);
  const fileBase = singular(module);
  const fieldEntries = Object.entries(module.fields);
  const interfaceFields = fieldEntries.map(([name, kind]) => `  ${name}${kind.endsWith("?") ? "?" : ""}: ${tsField[kind]};`).join("\n");
  const schemaFields = fieldEntries.map(([name, kind]) => `    ${name}: ${mongooseField[kind]}`).join(",\n");
  const validatorFields = fieldEntries.map(([name, kind]) => `    ${name}: ${zodField[kind]}`).join(",\n");

  write(path.join(base, "models", `${fileBase}.model.ts`), `
import { Schema, Types, model } from "mongoose";

export interface ${className}Document {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
${interfaceFields}
  createdAt: Date;
  updatedAt: Date;
}

const ${lowerClass}Schema = new Schema<${className}Document>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
${schemaFields}
  },
  { timestamps: true }
);

${lowerClass}Schema.index({ storeId: 1, createdAt: -1 });
export const ${className}Model = model<${className}Document>("${className}", ${lowerClass}Schema);
`);

  write(path.join(base, "repositories", `${fileBase}.repository.ts`), `
import { BaseRepository } from "../../../common/repositories/base.repository";
import { ${className}Document, ${className}Model } from "../models/${fileBase}.model";

export class ${className}Repository extends BaseRepository<${className}Document> {
  constructor() {
    super(${className}Model);
  }
}
`);

  write(path.join(base, "services", `${fileBase}.service.ts`), `
import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { ${className}Document } from "../models/${fileBase}.model";
import { ${className}Repository } from "../repositories/${fileBase}.repository";

export class ${className}Service extends BaseTenantService<${className}Document> {
  constructor() {
    super(new ${className}Repository(), ${JSON.stringify(module.searchable)});
  }
}
`);

  write(path.join(base, "controllers", `${fileBase}.controller.ts`), `
import { BaseTenantController } from "../../../common/controllers/base-tenant.controller";
import { StoreRepository } from "../../stores/repositories/store.repository";
import { ${className}Document } from "../models/${fileBase}.model";
import { ${className}Service } from "../services/${fileBase}.service";

export class ${className}Controller extends BaseTenantController<${className}Document> {
  constructor() {
    super(new ${className}Service(), new StoreRepository());
  }
}
`);

  write(path.join(base, "validators", `${fileBase}.validators.ts`), `
import { z } from "zod";

const objectId = z.string().regex(/^[a-f\\d]{24}$/i);

export const create${className}Schema = z.object({
  body: z.object({
    storeId: objectId.optional(),
${validatorFields}
  })
});

export const update${className}Schema = z.object({
  body: create${className}Schema.shape.body.partial()
});
`);

  write(path.join(base, "routes", `${fileBase}.routes.ts`), `
import { Permissions } from "../../../constants/roles";
import { buildTenantCrudRoutes } from "../../../common/routes/tenant-crud.routes";
import { ${className}Controller } from "../controllers/${fileBase}.controller";
import { create${className}Schema, update${className}Schema } from "../validators/${fileBase}.validators";

export const ${lowerClass}Router = buildTenantCrudRoutes(
  new ${className}Controller(),
  Permissions.${module.permission},
  create${className}Schema,
  update${className}Schema
);
`);

  write(path.join(base, "types", `${fileBase}.types.ts`), `
export type ${className}ModuleName = "${module.name}";
export type ${className}SearchField = ${module.searchable.map((field) => `"${field}"`).join(" | ") || "never"};
`);
  write(path.join(base, "dtos", `${fileBase}.dto.ts`), `
import { z } from "zod";
import { create${className}Schema, update${className}Schema } from "../validators/${fileBase}.validators";

export type Create${className}Dto = z.infer<typeof create${className}Schema>["body"];
export type Update${className}Dto = z.infer<typeof update${className}Schema>["body"];
`);
  write(path.join(base, "interfaces", `${fileBase}.interface.ts`), `
import { ${className}Document } from "../models/${fileBase}.model";

export type I${className} = ${className}Document;
`);
  write(path.join(base, "constants", `${fileBase}.constants.ts`), `
export const ${className.toUpperCase()}_MODULE = "${module.name}";
export const ${className.toUpperCase()}_SEARCHABLE_FIELDS = ${JSON.stringify(module.searchable)} as const;
`);
}

for (const module of endpointOnly) {
  const className = `${pascal(module.name)}Module`;
  const base = path.join(modulesRoot, module.name);
  write(path.join(base, "constants", `${module.name}.constants.ts`), `
export const ${pascal(module.name).toUpperCase()}_MODULE = "${module.name}";
`);
  write(path.join(base, "types", `${module.name}.types.ts`), `
export type ${className}Name = "${module.name}";
`);
  write(path.join(base, "dtos", `${module.name}.dto.ts`), `
export interface ${className}Dto {
  storeId?: string;
}
`);
  write(path.join(base, "interfaces", `${module.name}.interface.ts`), `
export interface I${className} {
  module: "${module.name}";
}
`);
  write(path.join(base, "models", `${module.name}.model.ts`), `
export interface ${className}ReadModel {
  module: "${module.name}";
}
`);
  write(path.join(base, "repositories", `${module.name}.repository.ts`), `
export class ${className}Repository {
  async health() {
    return { module: "${module.name}", healthy: true };
  }
}
`);
  write(path.join(base, "services", `${module.name}.service.ts`), `
import { ${className}Repository } from "../repositories/${module.name}.repository";

export class ${className}Service {
  private readonly repository = new ${className}Repository();

  async status() {
    return this.repository.health();
  }
}
`);
  write(path.join(base, "controllers", `${module.name}.controller.ts`), `
import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { ${className}Service } from "../services/${module.name}.service";

const service = new ${className}Service();

export class ${className}Controller {
  status = async (_req: Request, res: Response) => {
    const status = await service.status();
    return successResponse(res, status, "Module available");
  };
}
`);
  write(path.join(base, "validators", `${module.name}.validators.ts`), `
import { z } from "zod";

export const ${module.name}QuerySchema = z.object({
  query: z.object({ storeId: z.string().optional() }).partial()
});
`);
  write(path.join(base, "routes", `${module.name}.routes.ts`), `
import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { ${className}Controller } from "../controllers/${module.name}.controller";

const controller = new ${className}Controller();
export const ${module.name}Router = Router();

${module.name}Router.use(authenticate, authorize(Permissions.${module.permission}));
${module.name}Router.get("/", asyncHandler(controller.status));
`);
}

const gitkeeps = [];
function collectGitkeeps(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectGitkeeps(fullPath);
    } else if (entry.name === ".gitkeep") {
      gitkeeps.push(fullPath);
    }
  }
}
collectGitkeeps(modulesRoot);
for (const file of gitkeeps) {
  fs.unlinkSync(file);
}

console.log(`Generated ${modules.length + endpointOnly.length} modules and removed ${gitkeeps.length} .gitkeep files.`);
