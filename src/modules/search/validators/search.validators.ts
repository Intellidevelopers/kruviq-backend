import { z } from "zod";

export const searchQuerySchema = z.object({
  query: z.object({
    q: z.string().min(1),
    type: z.enum(["all", "products", "orders", "customers"]).default("all"),
    limit: z.coerce.number().min(1).max(50).default(20)
  })
});
