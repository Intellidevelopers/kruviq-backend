import { Schema, Types, model } from "mongoose";

export interface StoreDocument {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  name: string;
  subdomain: string;
  logo?: string;
  banner?: string;
  description: string;
  category: string;
  phoneNumber: string;
  whatsappNumber: string;
  email?: string;
  address: string;
  theme?: "minimal" | "editorial" | "boutique";
  primaryColor?: string;
  socials?: {
    instagram?: string;
    twitter?: string;
    facebook?: string;
    tiktok?: string;
  };
  status: "draft" | "active" | "suspended";
  isOpen: boolean;
  onboarding: { storeCreated: boolean; domainSetupCompleted: boolean; firstProductCreated: boolean };
  domains: Array<{ hostname: string; verified: boolean; sslStatus: "pending" | "active" | "failed"; dnsVerificationToken: string }>;
  subscription: { plan: "free" | "starter" | "business" | "premium" | "growth" | "scale"; renewsAt?: Date };
  usage: { products: number; orders: number };
  businessState?: string;
  codEnabled: boolean;
  paymentInfo?: {
    bankName?: string;
    accountName?: string;
    accountNumber?: string;
    note?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const storeSchema = new Schema<StoreDocument>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    logo: String,
    banner: String,
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    phoneNumber: { type: String, required: true },
    whatsappNumber: { type: String, required: true },
    email: String,
    address: { type: String, required: true },
    theme: { type: String, enum: ["minimal", "editorial", "boutique"] },
    primaryColor: String,
    socials: {
      instagram: String,
      twitter: String,
      facebook: String,
      tiktok: String
    },
    status: { type: String, enum: ["draft", "active", "suspended"], default: "draft", index: true },
    isOpen: { type: Boolean, default: true, index: true },
    onboarding: {
      storeCreated: { type: Boolean, default: false },
      domainSetupCompleted: { type: Boolean, default: false },
      firstProductCreated: { type: Boolean, default: false }
    },
    domains: [
      {
        hostname: { type: String, lowercase: true, trim: true },
        verified: { type: Boolean, default: false },
        sslStatus: { type: String, enum: ["pending", "active", "failed"], default: "pending" },
        dnsVerificationToken: { type: String, required: true }
      }
    ],
    subscription: {
      plan: { type: String, enum: ["free", "starter", "business", "premium", "growth", "scale"], default: "free" },
      renewsAt: Date
    },
    usage: {
      products: { type: Number, default: 0 },
      orders: { type: Number, default: 0 }
    },
    businessState: String,
    codEnabled: { type: Boolean, default: false },
    paymentInfo: {
      bankName: String,
      accountName: String,
      accountNumber: String,
      note: String
    }
  },
  { timestamps: true }
);

storeSchema.index({ "domains.hostname": 1 }, { sparse: true });
export const StoreModel = model<StoreDocument>("Store", storeSchema);
