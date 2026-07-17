import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { UploadsModuleService } from "../services/uploads.service";

const service = new UploadsModuleService();

export class UploadsModuleController {
  upload = async (req: Request, res: Response) => {
    const file = req.file;
    if (!file) {
      return successResponse(res, null, "No file uploaded", 400);
    }
    const folder = String(req.body.folder ?? "kruviq");
    const uploaded = await service.uploadImage(file, folder);
    return successResponse(res, uploaded, "Upload completed", 201);
  };
}
