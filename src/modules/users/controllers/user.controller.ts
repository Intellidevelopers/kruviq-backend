import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { UserService } from "../services/user.service";

const users = new UserService();

export class UserController {
  me = async (req: Request, res: Response) => {
    const user = await users.me(req.actor!.id);
    return successResponse(res, user, "Profile fetched");
  };

  updateProfile = async (req: Request, res: Response) => {
    const user = await users.updateProfile(req.actor!.id, req.body);
    return successResponse(res, user, "Profile updated");
  };

  changePassword = async (req: Request, res: Response) => {
    await users.changePassword(req.actor!.id, req.body.currentPassword, req.body.nextPassword);
    return successResponse(res, null, "Password changed");
  };
}
