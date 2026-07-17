import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { ProductService } from "../services/product.service";

const products = new ProductService();

export class ProductController {
  create = async (req: Request, res: Response) => {
    const uploadedImages = await products.uploadProductImages(req.files as Express.Multer.File[]);
    const product = await products.create(req.actor!.id, {
      ...req.body,
      images: [...(req.body.images ?? []), ...uploadedImages]
    });
    return successResponse(res, product, "Product created", 201);
  };

  duplicate = async (req: Request, res: Response) => {
    const product = await products.duplicate(req.actor!.id, req.params.id);
    return successResponse(res, product, "Product duplicated", 201);
  };
}
