import bcrypt from "bcrypt";
import "dotenv/config";
import { connectMongo, disconnectMongo } from "../src/database/mongoose";
import { UserModel } from "../src/modules/users/models/user.model";
import { Roles } from "../src/constants/roles";

async function main() {
  const args = process.argv.slice(2);
  const name = args.find((arg) => arg.startsWith("--name="))?.split("=")[1] || "Admin";
  const email = args.find((arg) => arg.startsWith("--email="))?.split("=")[1];
  const password = args.find((arg) => arg.startsWith("--password="))?.split("=")[1];

  if (!email || !password) {
    console.error("Usage: npx tsx tools/create-admin.ts --email=admin@example.com --password=YourSecurePassword123 [--name=Admin Name]");
    process.exit(1);
  }

  await connectMongo();

  const exists = await UserModel.exists({ email });
  if (exists) {
    console.error(`User with email ${email} already exists!`);
    await disconnectMongo();
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await UserModel.create({
    name,
    email,
    passwordHash,
    role: Roles.SUPER_ADMIN,
    emailVerifiedAt: new Date()
  });

  console.log(`Admin user created successfully!`);
  console.log(`ID: ${user._id}`);
  console.log(`Name: ${user.name}`);
  console.log(`Email: ${user.email}`);
  console.log(`Role: ${user.role}`);

  await disconnectMongo();
  process.exit(0);
}

main().catch((error) => {
  console.error("Failed to create admin user:", error);
  process.exit(1);
});
