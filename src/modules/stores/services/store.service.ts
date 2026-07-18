import crypto from "crypto";
import { AppError } from "../../../common/errors/app-error";
import { StoreModel } from "../models/store.model";
import { UserModel } from "../../users/models/user.model";
import { sendEmail } from "../../../services/email.service";
import { emailTemplates } from "../../../services/email-templates";

// Helper function to generate a slug from a string
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric characters with hyphens
    .replace(/^-+|-+$/g, "") // Trim hyphens from start and end
    .slice(0, 48); // Limit length to 48 characters
}

// Helper function to find a unique subdomain
async function findUniqueSubdomain(baseSlug: string): Promise<string> {
  let subdomain = baseSlug;
  let counter = 2;

  // Ensure the base slug is at least 3 characters long
  if (subdomain.length < 3) {
    subdomain = subdomain.padEnd(3, "x");
  }

  // Check if the subdomain is available
  while (await StoreModel.exists({ subdomain })) {
    // Append counter and ensure total length doesn't exceed 50 characters
    const suffix = `-${counter}`;
    const maxBaseLength = 50 - suffix.length;
    subdomain = baseSlug.slice(0, maxBaseLength) + suffix;
    counter++;
  }

  return subdomain;
}

export class StoreService {
  async me(ownerId: string) {
    return StoreModel.findOne({ ownerId }).sort({ createdAt: -1 }).lean();
  }

  async create(ownerId: string, input: Record<string, unknown>) {
    // Generate temporary unique subdomain
    const tempSubdomain = await findUniqueSubdomain(`temp-${Date.now()}`);
    return StoreModel.create({
      ...input,
      subdomain: tempSubdomain,
      ownerId,
      status: "draft",
      onboarding: { storeCreated: true, domainSetupCompleted: false, firstProductCreated: false },
      subscription: { plan: "free" },
      usage: { products: 0, orders: 0 }
    });
  }

  async setupDomain(ownerId: string, storeId: string, subdomain: string) {
    // Validate and find unique subdomain
    const cleanedSubdomain = subdomain.toLowerCase().trim();
    const uniqueSubdomain = await findUniqueSubdomain(cleanedSubdomain);

    const store = await StoreModel.findOneAndUpdate(
      { _id: storeId, ownerId },
      { 
        subdomain: uniqueSubdomain, 
        onboarding: { storeCreated: true, domainSetupCompleted: true, firstProductCreated: false },
        status: "active"
      },
      { new: true }
    );

    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }

    // Send store created email
    const user = await UserModel.findById(ownerId);
    if (user) {
      await sendEmail(
        user.email,
        "Your Store Has Been Created! - Kruviq",
        emailTemplates.storeCreated(user.name, store.name)
      );
    }

    return store;
  }

  async update(ownerId: string, storeId: string, input: Record<string, unknown>) {
    const store = await StoreModel.findOneAndUpdate({ _id: storeId, ownerId }, input, { new: true });
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    return store;
  }

  async addDomain(ownerId: string, storeId: string, hostname: string) {
    const dnsVerificationToken = crypto.randomBytes(24).toString("hex");
    const store = await StoreModel.findOneAndUpdate(
      { _id: storeId, ownerId, "domains.hostname": { $ne: hostname } },
      { $push: { domains: { hostname, verified: false, sslStatus: "pending", dnsVerificationToken } } },
      { new: true }
    );
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found or domain already exists");
    }
    return store;
  }

  async dashboardGate(ownerId: string, storeId: string) {
    const store = await StoreModel.findOne({ _id: storeId, ownerId }).lean();
    if (!store) {
      throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
    }
    if (!store.onboarding.storeCreated || !store.onboarding.domainSetupCompleted || !store.onboarding.firstProductCreated) {
      throw new AppError(403, "ONBOARDING_INCOMPLETE", "Complete store setup, domain setup, and create a first product before dashboard access");
    }
    return store;
  }
}
