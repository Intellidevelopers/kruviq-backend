import { BaseRepository } from "../../../common/repositories/base.repository";
import { OrderDocument, OrderModel } from "../models/order.model";

export class OrderRepository extends BaseRepository<OrderDocument> {
  constructor() {
    super(OrderModel);
  }
}
