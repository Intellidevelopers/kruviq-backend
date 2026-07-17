import { z } from "zod";

export const dashboardQuerySchema = z.object({
  query: z.object({ storeId: z.string().optional() }).partial()
});
