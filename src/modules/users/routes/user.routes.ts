import { Router } from "express";
import { authenticate } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../common/utils/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { UserController } from "../controllers/user.controller";
import { changePasswordSchema, updateProfileSchema } from "../validators/user.validators";

const controller = new UserController();
export const userRouter = Router();

userRouter.use(authenticate);
userRouter.get("/me", asyncHandler(controller.me));
userRouter.patch("/me", validate(updateProfileSchema), asyncHandler(controller.updateProfile));
userRouter.post("/change-password", validate(changePasswordSchema), asyncHandler(controller.changePassword));
