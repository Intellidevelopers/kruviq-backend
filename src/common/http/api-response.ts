import { Response } from "express";

type ApiMeta = Record<string, unknown>;

export function successResponse<T>(res: Response, data: T, message = "Success", statusCode = 200, meta?: ApiMeta) {
  return res.status(statusCode).json({ success: true, message, data, meta });
}

export function failResponse(res: Response, statusCode: number, code: string, message: string, details?: unknown) {
  return res.status(statusCode).json({ success: false, code, message, details });
}
