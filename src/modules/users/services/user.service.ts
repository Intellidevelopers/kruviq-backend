import bcrypt from "bcrypt";
import { AppError } from "../../../common/errors/app-error";
import { UserModel } from "../models/user.model";
import { UserRepository } from "../repositories/user.repository";

export class UserService {
  private readonly users = new UserRepository();

  async me(userId: string) {
    const user = await this.users.findById(userId);
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    return user;
  }

  async updateProfile(userId: string, input: { name?: string; phone?: string; avatar?: string }) {
    const user = await this.users.updateOne({ _id: userId }, input);
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    return user;
  }

  async changePassword(userId: string, currentPassword: string, nextPassword: string) {
    const user = await UserModel.findById(userId).select("+passwordHash");
    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      throw new AppError(401, "INVALID_PASSWORD", "Current password is incorrect");
    }
    user.passwordHash = await bcrypt.hash(nextPassword, 12);
    user.sessions.forEach((session: { revokedAt?: Date }) => {
      session.revokedAt = new Date();
    });
    await user.save();
  }
}
