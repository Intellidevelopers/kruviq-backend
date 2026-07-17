import { FilterQuery, Types } from "mongoose";
import { AppError } from "../errors/app-error";
import { BaseRepository, PaginationInput } from "../repositories/base.repository";

export interface TenantOwned {
  storeId?: Types.ObjectId | string;
}

export class BaseTenantService<T extends TenantOwned> {
  constructor(
    protected readonly repository: BaseRepository<T>,
    private readonly searchableFields: string[] = []
  ) {}

  async list(storeIds: string[], input: PaginationInput) {
    return this.repository.paginate(this.scope(storeIds), input, this.searchableFields);
  }

  async create(storeId: string, input: Partial<T>) {
    return this.repository.create({ ...input, storeId } as Partial<T>);
  }

  async update(storeIds: string[], id: string, input: Partial<T>) {
    const item = await this.repository.updateOne({ _id: id, ...this.scope(storeIds) } as FilterQuery<T>, input);
    if (!item) {
      throw new AppError(404, "RESOURCE_NOT_FOUND", "Resource not found");
    }
    return item;
  }

  async remove(storeIds: string[], id: string) {
    const result = await this.repository.deleteOne({ _id: id, ...this.scope(storeIds) } as FilterQuery<T>);
    if (result.deletedCount === 0) {
      throw new AppError(404, "RESOURCE_NOT_FOUND", "Resource not found");
    }
  }

  protected scope(storeIds: string[]) {
    return { storeId: { $in: storeIds } };
  }
}
