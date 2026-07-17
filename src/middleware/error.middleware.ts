import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../common/errors/app-error";
import { failResponse } from "../common/http/api-response";
import { logger } from "../utils/logger";

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return failResponse(res, 422, "VALIDATION_ERROR", "Validation failed", error.flatten());
  }

  if (error instanceof AppError) {
    return failResponse(res, error.statusCode, error.code, error.message, error.details);
  }

  logger.error("Unhandled application error", error);
  return failResponse(res, 500, "INTERNAL_SERVER_ERROR", "Something went wrong");
};
