import { FilterQuery, Model, PipelineStage, Types, UpdateQuery } from "mongoose";

export interface PaginationInput {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  status?: string;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export class BaseRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  async create(input: Partial<T>) {
    return this.model.create(input);
  }

  async findById(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.model.findById(id);
  }

  async findOne(filter: FilterQuery<T>, options: { lean?: boolean } = {}) {
    let query = this.model.findOne(filter);
    if (options.lean) {
      query = query.lean();
    }
    return query;
  }

  async findOneAndUpdate(
    filter: FilterQuery<T>,
    update: UpdateQuery<T>,
    options: { new?: boolean; upsert?: boolean; runValidators?: boolean } = {}
  ) {
    return this.model.findOneAndUpdate(filter, update, {
      new: true,
      runValidators: true,
      ...options
    });
  }

  async updateOne(filter: FilterQuery<T>, update: UpdateQuery<T>) {
    return this.model.findOneAndUpdate(filter, update, { new: true, runValidators: true });
  }

  async deleteOne(filter: FilterQuery<T>) {
    return this.model.deleteOne(filter);
  }

  async paginate(filter: FilterQuery<T>, input: PaginationInput = {}, searchableFields: string[] = []): Promise<PaginatedResult<T>> {
    const page = Math.max(Number(input.page ?? 1), 1);
    const limit = Math.min(Math.max(Number(input.limit ?? 20), 1), 100);
    const sortBy = input.sortBy ?? "createdAt";
    const sortDirection = input.sortDirection === "asc" ? 1 : -1;
    const query = { ...filter } as Record<string, unknown>;

    if (input.status) {
      query.status = input.status;
    }

    if (input.search && searchableFields.length > 0) {
      query.$or = searchableFields.map((field) => ({ [field]: { $regex: input.search, $options: "i" } }));
    }

    const [items, total] = await Promise.all([
      this.model
        .find(query as FilterQuery<T>)
        .sort({ [sortBy]: sortDirection })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<T[]>(),
      this.model.countDocuments(query as FilterQuery<T>)
    ]);

    return { items, page, limit, total, pages: Math.ceil(total / limit) };
  }

  async aggregate<R>(pipeline: PipelineStage[]) {
    return this.model.aggregate<R>(pipeline);
  }
}
