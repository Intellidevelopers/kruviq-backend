import { UserModel } from "../../users/models/user.model";

export class AuthRepository {
  async revokeSession(userId: string, sessionId: string) {
    return UserModel.updateOne({ _id: userId, "sessions._id": sessionId }, { $set: { "sessions.$.revokedAt": new Date() } });
  }
}
