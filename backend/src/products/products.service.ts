import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ProductsRepository } from './products.repository';
import { ProductEntity } from './entities/product.entity';
import { CategoryEntity } from '../categories/entities/category.entity';
import { ProductVariantEntity } from '../product-variants/entities/product-variant.entity';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,

    @InjectRepository(CategoryEntity)
    private readonly categoryRepository: Repository<CategoryEntity>,

    @InjectRepository(ProductVariantEntity)
    private readonly variantRepository: Repository<ProductVariantEntity>,
  ) {}

  async findAll() {
    return this.productsRepository.findAll();
  }

  async findFeatured() {
    return this.productsRepository.findFeatured();
  }

  async findBySlug(slug: string) {
    const product = await this.productsRepository.findBySlug(slug);

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    return product;
  }

  async findMany(query: QueryProductDto) {
    return this.productsRepository.findMany(query);
  }

  async findOne(id: number) {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm');
    }

    return product;
  }

  async create(dto: CreateProductDto) {
    const existingProduct = await this.productsRepository.findBySlug(
      dto.slug,
    );

    if (existingProduct) {
      throw new ConflictException('Slug sản phẩm đã tồn tại');
    }

    const category = await this.categoryRepository.findOne({
      where: {
        id: dto.categoryId,
      },
    });

    if (!category) {
      throw new BadRequestException('Danh mục không tồn tại');
    }

    const product = this.productsRepository.create({
      ...dto,
      status: dto.status || 'active',
    });

    const savedProduct = await this.productsRepository.save(product);

    // Tạo biến thể mặc định để giỏ hàng có thể sử dụng
    const defaultVariant = this.variantRepository.create({
      productId: savedProduct.id,
      name: savedProduct.name,
      sku: null,
      price: String(savedProduct.price),
      stock: savedProduct.stock,
      status: savedProduct.status,
    });

    await this.variantRepository.save(defaultVariant);

    return savedProduct;
  }

  async update(id: number, dto: UpdateProductDto) {
    const product = await this.findOne(id);

    if (dto.slug && dto.slug !== product.slug) {
      const existingProduct = await this.productsRepository.findBySlug(
        dto.slug,
      );

      if (existingProduct) {
        throw new ConflictException('Slug sản phẩm đã tồn tại');
      }
    }

    if (dto.categoryId !== undefined) {
      const category = await this.categoryRepository.findOne({
        where: {
          id: dto.categoryId,
        },
      });

      if (!category) {
        throw new BadRequestException('Danh mục không tồn tại');
      }
    }

    Object.assign(product, dto);

    return this.productsRepository.save(product);
  }

  async remove(id: number) {
    const product = await this.findOne(id);

    await this.productsRepository.remove(product);

    return {
      message: 'Xóa sản phẩm thành công',
    };
  }
}