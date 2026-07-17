import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { EmailsModuleService } from "../services/emails.service";

const service = new EmailsModuleService();

export class EmailsModuleController {
  send = async (req: Request, res: Response) => {
    const result = await service.sendTransactional(req.body);
    return successResponse(res, result, "Email sent");
  };
}
