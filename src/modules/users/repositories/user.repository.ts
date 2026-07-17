import { BaseRepository } from "../../../common/repositories/base.repository";
import { UserDocument, UserModel } from "../models/user.model";

export class UserRepository extends BaseRepository<UserDocument> {
  constructor() {
    super(UserModel);
  }
}
