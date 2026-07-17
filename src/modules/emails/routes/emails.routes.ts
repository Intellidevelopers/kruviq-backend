import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { EmailsModuleController } from "../controllers/emails.controller";
import { sendEmailSchema } from "../validators/emails.validators";

const controller = new EmailsModuleController();
export const emailsRouter = Router();

emailsRouter.use(authenticate, authorize(Permissions.MANAGE_SETTINGS));
emailsRouter.post("/send", validate(sendEmailSchema), asyncHandler(controller.send));
