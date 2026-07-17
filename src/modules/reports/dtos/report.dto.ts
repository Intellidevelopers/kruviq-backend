import { z } from "zod";
import { createReportSchema, updateReportSchema } from "../validators/report.validators";

export type CreateReportDto = z.infer<typeof createReportSchema>["body"];
export type UpdateReportDto = z.infer<typeof updateReportSchema>["body"];
