import { Router } from "express";
import multer from "multer";
import { Permissions } from "../../../constants/roles";
import { authenticate, authorize } from "../../../middleware/auth.middleware";
import { asyncHandler } from "../../../middleware/async-handler";
import { UploadsModuleController } from "../controllers/uploads.controller";

const controller = new UploadsModuleController();
export const uploadsRouter = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    callback(null, file.mimetype.startsWith("image/"));
  }
});

uploadsRouter.use(authenticate, authorize(Permissions.MANAGE_STORE));
uploadsRouter.post("/image", upload.single("file"), asyncHandler(controller.upload));
