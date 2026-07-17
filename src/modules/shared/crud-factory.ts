import { Router } from "express";
import { Model } from "mongoose";
import { z } from "zod";
import { successResponse } from "../../common/http/api-response";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { asyncHandler } from "../../middleware/async-handler";
import { validate } from "../../middleware/validate.middleware";

export function createCrudRouter<T>(model: Model<T>, createSchema: z.ZodTypeAny, updateSchema: z.ZodTypeAny, permission: string) {
  const router = Router();

  router.use(authenticate, authorize(permission));

  router.get(
    "/",
    asyncHandler(async (req, res) => {
      const page = Math.max(Number(req.query.page ?? 1), 1);
      const limit = Math.min(Math.max(Number(req.query.limit ?? 20), 1), 100);
      const skip = (page - 1) * limit;
      const filter = req.actor?.storeId ? { storeId: req.actor.storeId } : {};
      const [items, total] = await Promise.all([
        model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        model.countDocuments(filter)
      ]);
      return successResponse(res, items, "Fetched successfully", 200, { page, limit, total });
    })
  );

  router.post(
    "/",
    validate(createSchema),
    asyncHandler(async (req, res) => {
      const payload = req.actor?.storeId ? { ...req.body, storeId: req.actor.storeId } : req.body;
      const item = await model.create(payload);
      return successResponse(res, item, "Created successfully", 201);
    })
  );

  router.patch(
    "/:id",
    validate(updateSchema),
    asyncHandler(async (req, res) => {
      const item = await model.findOneAndUpdate({ _id: req.params.id, ...(req.actor?.storeId ? { storeId: req.actor.storeId } : {}) }, req.body, {
        new: true
      });
      return successResponse(res, item, "Updated successfully");
    })
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      await model.deleteOne({ _id: req.params.id, ...(req.actor?.storeId ? { storeId: req.actor.storeId } : {}) });
      return successResponse(res, null, "Deleted successfully");
    })
  );

  return router;
}
