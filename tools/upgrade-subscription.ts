#!/usr/bin/env tsx
import "dotenv/config";
import mongoose from "mongoose";
import { SubscriptionModel } from "../src/modules/subscriptions/models/subscription.model";
import { StoreModel } from "../src/modules/stores/models/store.model";
import { UserModel } from "../src/modules/users/models/user.model";

async function main() {
  // Parse arguments
  const args = process.argv.slice(2);
  const email = args.find((arg) => arg.startsWith("--email="))?.split("=")[1];
  const plan = args.find((arg) => arg.startsWith("--plan="))?.split("=")[1] as "growth" | "scale";

  if (!email || !plan) {
    console.error("Usage: tsx tools/upgrade-subscription.ts --email=user@example.com --plan=growth|scale");
    process.exit(1);
  }

  if (!["growth", "scale"].includes(plan)) {
    console.error("Invalid plan. Use 'growth' or 'scale'.");
    process.exit(1);
  }

  // Connect to MongoDB
  console.log("Connecting to MongoDB...");
  await mongoose.connect(process.env.MONGODB_URI!);
  console.log("MongoDB connected");

  // Find user by email
  console.log(`Looking for user with email: ${email}`);
  const user = await UserModel.findOne({ email });
  if (!user) {
    console.error("User not found");
    process.exit(1);
  }

  console.log(`Found user: ${user._id}`);

  // Find user's store
  console.log(`Looking for store for user: ${user._id}`);
  const store = await StoreModel.findOne({ ownerId: user._id });
  if (!store) {
    console.error("Store not found");
    process.exit(1);
  }

  console.log(`Found store: ${store._id} (${store.name})`);

  // Update subscription
  console.log(`Updating subscription to ${plan}...`);
  
  // Update or create subscription document
  const subscription = await SubscriptionModel.findOneAndUpdate(
    { storeId: store._id },
    { plan, status: "active" },
    { new: true, upsert: true }
  );

  // Update store's embedded subscription
  await StoreModel.updateOne(
    { _id: store._id },
    { "subscription.plan": plan }
  );

  console.log("Upgrade successful!");
  console.log({
    user: { _id: user._id, email: user.email },
    store: { _id: store._id, name: store.name },
    subscription: { _id: subscription._id, plan: subscription.plan, status: subscription.status },
  });

  // Disconnect
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
