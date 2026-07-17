import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const createDomainSchema = z.object({
  body: z.object({
    storeId: objectId.optional(),
    hostname: z.string().min(1),
    verified: z.boolean().default(false),
    sslStatus: z.enum(['pending', 'active', 'failed']).default('pending'),
    dnsVerificationToken: z.string().min(1),
    status: z.enum(['active', 'inactive', 'archived']).default('active')
  })
});

export const updateDomainSchema = z.object({
  body: createDomainSchema.shape.body.partial()
});
