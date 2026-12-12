import { AppDataSource } from "../database";
import { Business } from "../models/business.model";
import { MenuCategory, MenuCategoryType } from "../models/menu-category.model";

export interface CreateMenuCategoryInput {
  name: string;
  description?: string | null;
  categoryType: MenuCategoryType;
  displayOrder?: number;
}

export interface UpdateMenuCategoryInput {
  name?: string;
  description?: string | null;
  categoryType?: MenuCategoryType;
  displayOrder?: number;
}

export interface ListMenuCategoriesInput {
  page?: number;
  limit?: number;
  categoryType?: MenuCategoryType;
  isActive?: boolean;
  search?: string;
}

export class MenuCategoryService {
  private static get repository() {
    return AppDataSource.getRepository(MenuCategory);
  }

  private static async validateBusiness(businessId: string) {
    const business = await AppDataSource.getRepository(Business).findOne({
      where: {
        id: businessId,
        status: "APPROVED" as any,
      },
    });

    if (!business) {
      throw new Error("Approved business not found");
    }
  }

  private static async ensureUniqueName(
    businessId: string,
    name: string,
    excludeId?: string
  ) {
    const query = this.repository
      .createQueryBuilder("category")
      .where("category.businessId = :businessId", { businessId })
      .andWhere("LOWER(category.name) = LOWER(:name)", { name });

    if (excludeId) {
      query.andWhere("category.id != :excludeId", { excludeId });
    }

    if (await query.getOne()) {
      throw new Error("Menu category name already exists");
    }
  }

  static async create(
    businessId: string,
    input: CreateMenuCategoryInput
  ) {
    await this.validateBusiness(businessId);

    const name = input.name.trim();

    if (!name) {
      throw new Error("Category name is required");
    }

    await this.ensureUniqueName(businessId, name);

    const category = this.repository.create({
      businessId,
      name,
      description: input.description?.trim() || null,
      categoryType: input.categoryType,
      displayOrder: input.displayOrder ?? 0,
      isActive: true,
    });

    return this.repository.save(category);
  }

  static async list(
    businessId: string,
    filters: ListMenuCategoriesInput
  ) {
    await this.validateBusiness(businessId);

    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(100, Math.max(1, filters.limit ?? 20));

    const query = this.repository
      .createQueryBuilder("category")
      .where("category.businessId = :businessId", { businessId });

    if (filters.categoryType) {
      query.andWhere("category.categoryType = :categoryType", {
        categoryType: filters.categoryType,
      });
    }

    if (filters.isActive !== undefined) {
      query.andWhere("category.isActive = :isActive", {
        isActive: filters.isActive,
      });
    }

    if (filters.search?.trim()) {
      query.andWhere("category.name ILIKE :search", {
        search: `%${filters.search.trim()}%`,
      });
    }

    const [data, total] = await query
      .orderBy("category.displayOrder", "ASC")
      .addOrderBy("category.name", "ASC")
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getById(businessId: string, categoryId: string) {
    await this.validateBusiness(businessId);

    const category = await this.repository.findOne({
      where: {
        id: categoryId,
        businessId,
      },
    });

    if (!category) {
      throw new Error("Menu category not found");
    }

    return category;
  }

  static async update(
    businessId: string,
    categoryId: string,
    input: UpdateMenuCategoryInput
  ) {
    const category = await this.getById(businessId, categoryId);

    if (input.name !== undefined) {
      const name = input.name.trim();

      if (!name) {
        throw new Error("Category name is required");
      }

      await this.ensureUniqueName(businessId, name, categoryId);
      category.name = name;
    }

    if (input.description !== undefined) {
      category.description = input.description?.trim() || null;
    }

    if (input.categoryType !== undefined) {
      category.categoryType = input.categoryType;
    }

    if (input.displayOrder !== undefined) {
      category.displayOrder = input.displayOrder;
    }

    return this.repository.save(category);
  }

  static async updateStatus(
    businessId: string,
    categoryId: string,
    isActive: boolean
  ) {
    const category = await this.getById(businessId, categoryId);

    category.isActive = isActive;

    return this.repository.save(category);
  }

  static async reorder(
    businessId: string,
    categoryIds: string[]
  ) {
    await this.validateBusiness(businessId);

    if (!categoryIds.length) {
      throw new Error("Category IDs are required");
    }

    if (new Set(categoryIds).size !== categoryIds.length) {
      throw new Error("Duplicate category IDs are not allowed");
    }

    return AppDataSource.transaction(async (manager) => {
      const repository = manager.getRepository(MenuCategory);

      const categories = await repository
        .createQueryBuilder("category")
        .where("category.businessId = :businessId", { businessId })
        .andWhere("category.id IN (:...categoryIds)", { categoryIds })
        .setLock("pessimistic_write")
        .getMany();

      if (categories.length !== categoryIds.length) {
        throw new Error(
          "One or more categories do not belong to this business"
        );
      }

      const categoryMap = new Map(
        categories.map((category) => [category.id, category])
      );

      const updated: MenuCategory[] = [];

      for (const [index, id] of categoryIds.entries()) {
        const category = categoryMap.get(id)!;
        category.displayOrder = index + 1;
        updated.push(category);
      }

      return repository.save(updated);
    });
  }
}
