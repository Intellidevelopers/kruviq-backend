import { Types } from "mongoose";

export type ActorRole = "super_admin" | "business_owner" | "customer";

declare global {
  namespace Express {
    interface Request {
      actor?: {
        id: string;
        role: ActorRole;
        storeId?: string;
        permissions: string[];
        sessionId?: string;
      };
      tenant?: {
        storeId: string;
        ownerId: Types.ObjectId;
        subdomain: string;
        customDomain?: string;
        subscriptionPlan: string;
      };
    }
  }
}
