import { BaseTenantService } from "../../../common/services/base-tenant.service";
import { DiscountDocument } from "../models/discount.model";
import { DiscountRepository } from "../repositories/discount.repository";
import { AppError } from "../../../common/errors/app-error";

export class DiscountService extends BaseTenantService<DiscountDocument> {
  constructor() {
    super(new DiscountRepository(), ["code","status"]);
  }

  async validateAndCalculate(
    storeId: string,
    code: string,
    subtotal: number
  ): Promise<{
    discount: DiscountDocument;
    amount: number;
    total: number;
  }> {
    // Find discount by code and store
    const discount = await this.repository.findOne({
      storeId,
      code: code.trim().toUpperCase()
    });

    if (!discount) {
      throw new AppError(404, "DISCOUNT_NOT_FOUND", "Discount code not found");
    }

    // Check status
    if (discount.status !== "active") {
      throw new AppError(400, "DISCOUNT_INACTIVE", "Discount code is not active");
    }

    // Check date range
    const now = new Date();
    if (discount.startsAt && now < discount.startsAt) {
      throw new AppError(400, "DISCOUNT_NOT_STARTED", "Discount code is not yet valid");
    }
    if (discount.endsAt && now > discount.endsAt) {
      throw new AppError(400, "DISCOUNT_EXPIRED", "Discount code has expired");
    }

    // Calculate discount amount
    let amount: number;
    if (discount.kind === "percentage") {
      amount = subtotal * (discount.value / 100);
    } else {
      amount = discount.value;
    }

    // Ensure discount doesn't make total negative
    amount = Math.min(amount, subtotal);
    const total = subtotal - amount;

    return { discount, amount, total };
  }
}
