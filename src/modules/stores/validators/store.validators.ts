import { z } from "zod";

export const createStoreSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120),
    subdomain: z.string().regex(/^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/).optional(),
    logo: z.string().url().optional(),
    banner: z.string().url().optional(),
    description: z.string().min(20).max(2000),
    category: z.string().min(2).max(80),
    phoneNumber: z.string().min(5).max(30),
    whatsappNumber: z.string().min(5).max(30),
    email: z.string().email().optional(),
    address: z.string().min(5).max(300),
    theme: z.enum(["minimal", "editorial", "boutique"]).optional(),
    primaryColor: z.string().optional(),
    socials: z.object({
      instagram: z.string().url().optional(),
      twitter: z.string().url().optional(),
      facebook: z.string().url().optional(),
      tiktok: z.string().url().optional()
    }).optional(),
    businessState: z.string().optional(),
    isOpen: z.boolean().optional(),
    codEnabled: z.boolean().optional(),
    paymentInfo: z.object({
      bankName: z.string().optional(),
      accountName: z.string().optional(),
      accountNumber: z.string().optional(),
      note: z.string().optional()
    }).optional()
  })
});

export const updateStoreSchema = z.object({
  body: createStoreSchema.shape.body.partial()
});

export const addDomainSchema = z.object({
  body: z.object({
    hostname: z.string().min(4).max(255).toLowerCase()
  })
});

export const setupDomainSchema = z.object({
  body: z.object({
    subdomain: z.string().regex(/^[a-z0-9][a-z0-9-]{2,48}[a-z0-9]$/)
  })
});

export const updateStoreAvailabilitySchema = z.object({
  body: z.object({
    isOpen: z.boolean()
  })
});
