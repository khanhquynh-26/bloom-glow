import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  Like,
  FindOptionsWhere,
  Between,
  MoreThanOrEqual,
  LessThanOrEqual,
} from 'typeorm';

import { ProductEntity } from './entities/product.entity';
import { QueryProductDto } from './dto/query-product.dto';

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly repository: Repository<ProductEntity>,
  ) {}

  findAll() {
    return this.repository.find({
      relations: ['category', 'images'],
      order: {
        id: 'DESC',
      },
    });
  }

  findFeatured() {
    return this.repository.find({
      where: {
        status: 'active',
      },
      relations: ['category', 'images'],
      order: {
        id: 'DESC',
      },
      take: 8,
    });
  }

  findById(id: number) {
    return this.repository.findOne({
      where: { id },
      relations: ['category', 'images'],
    });
  }

  findBySlug(slug: string) {
    return this.repository.findOne({
      where: { slug },
    });
  }

  async findMany(query: QueryProductDto) {
    const page = query.page || 1;
    const limit = query.limit || 10;

    const where: FindOptionsWhere<ProductEntity> = {};

    if (query.keyword) {
      where.name = Like(`%${query.keyword}%`);
    }

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.occasion) {
      where.occasion = query.occasion;
    }

    if (query.minPrice !== undefined && query.maxPrice !== undefined) {
      where.price = Between(String(query.minPrice), String(query.maxPrice));
    } else if (query.minPrice !== undefined) {
      where.price = MoreThanOrEqual(String(query.minPrice));
    } else if (query.maxPrice !== undefined) {
      where.price = LessThanOrEqual(String(query.maxPrice));
    }

    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'DESC';

    const [items, total] = await this.repository.findAndCount({
      where,
      relations: ['category', 'images'],
      order: {
        [sortBy]: sortOrder,
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  create(data: Partial<ProductEntity>) {
    return this.repository.create(data);
  }

  save(product: ProductEntity) {
    return this.repository.save(product);
  }

  remove(product: ProductEntity) {
    return this.repository.remove(product);
  }
}
