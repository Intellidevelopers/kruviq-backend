import { Schema, Types, model } from "mongoose";

export interface DomainDocument {
  _id: Types.ObjectId;
  storeId: Types.ObjectId;
  hostname: string;
  verified: boolean;
  sslStatus: "pending" | "active" | "failed";
  dnsVerificationToken: string;
  status: "active" | "inactive" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

const domainSchema = new Schema<DomainDocument>(
  {
    storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    hostname: { type: String, required: true, trim: true },
    verified: { type: Boolean, default: false },
    sslStatus: { type: String, enum: ['pending', 'active', 'failed'], default: 'pending', index: true },
    dnsVerificationToken: { type: String, required: true, trim: true },
    status: { type: String, enum: ['active', 'inactive', 'archived'], default: 'active', index: true }
  },
  { timestamps: true }
);

domainSchema.index({ storeId: 1, createdAt: -1 });
export const DomainModel = model<DomainDocument>("Domain", domainSchema);
