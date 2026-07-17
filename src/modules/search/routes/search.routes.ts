import { Router } from "express";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { validate } from "../../../middleware/validate.middleware";
import { SearchModuleController } from "../controllers/search.controller";
import { searchQuerySchema } from "../validators/search.validators";

const controller = new SearchModuleController();
export const searchRouter = Router();

searchRouter.use(authenticate, authorize(Permissions.READ_DASHBOARD));
searchRouter.get("/", validate(searchQuerySchema), asyncHandler(controller.search));
