import { z } from "zod";

export const sendInvoiceSchema = z.object({
  customerEmail: z.string().email().optional()
});
