import { Request, Response } from "express";
import { successResponse } from "../../../common/http/api-response";
import { OrderService } from "../services/order.service";

const orders = new OrderService();

export class OrderController {
  create = async (req: Request, res: Response) => {
    const actorId = req.actor?.id ?? null;
    const order = await orders.create(actorId, req.body);
    return successResponse(res, order, "Order created", 201);
  };
}