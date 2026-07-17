import { z } from "zod";

export const adminQuerySchema = z.object({
  query: z.object({ storeId: z.string().optional() }).partial()
});
