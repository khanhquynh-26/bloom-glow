import { ProductEntity } from '../products/entities/product.entity';
import { GiftSetItemEntity } from './entities/gift-set-item.entity';
import { CreateGiftSetItemDto } from './dto/create-gift-set-item.dto';

import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { GiftSetEntity } from './entities/gift-set.entity';

import { CreateGiftSetDto } from './dto/create-gift-sets.dto';
import { UpdateGiftSetDto } from './dto/update-gift-sets.dto';
import { UpdateGiftSetItemDto } from './dto/update-gift-set-item.dto';

@Injectable()
export class GiftSetsService {
    constructor(
        @InjectRepository(GiftSetEntity)
        private readonly giftSetRepository: Repository<GiftSetEntity>,

        @InjectRepository(GiftSetItemEntity)
        private readonly giftSetItemRepository: Repository<GiftSetItemEntity>,

        @InjectRepository(ProductEntity)
        private readonly productRepository: Repository<ProductEntity>,
    ) {}

    // Lấy tất cả set quà
    async findAll() {
        return this.giftSetRepository.find({
            order: {
                id: 'DESC',
            },
        });
    }

    // Lấy chi tiết một set quà
    async findOne(id: number) {
        const giftSet = await this.giftSetRepository.findOne({
            where: { id },
        });

        if (!giftSet) {
            throw new NotFoundException(
                'Không tìm thấy set quà',
            );
        }

        return giftSet;
    }

    // Tạo set quà mới
    async create(dto: CreateGiftSetDto) {
        const existing = await this.giftSetRepository.findOne({
            where: { slug: dto.slug },
        });

        if (existing) {
            throw new BadRequestException(
                'Slug set quà đã tồn tại',
            );
        }

        const giftSet = this.giftSetRepository.create({
            ...dto,
            price: String(dto.price),
            status: dto.status ?? 'active',
            stock: dto.stock ?? 0,
        });

        return this.giftSetRepository.save(giftSet);
    }

    // Cập nhật set quà
    async update(id: number, dto: UpdateGiftSetDto) {
        const giftSet = await this.findOne(id);

        if (dto.slug && dto.slug !== giftSet.slug) {
            const existing = await this.giftSetRepository.findOne({
                where: { slug: dto.slug },
            });

            if (existing) {
                throw new BadRequestException(
                    'Slug set quà đã tồn tại',
                );
            }
        }

        Object.assign(giftSet, {
            ...dto,
            ...(dto.price !== undefined
                ? { price: String(dto.price) }
                : {}),
        });

        return this.giftSetRepository.save(giftSet);
    }

    // Xóa set quà
    async remove(id: number) {
        const giftSet = await this.findOne(id);

        await this.giftSetRepository.remove(giftSet);

        return {
            message: 'Xóa set quà thành công',
        };
    }
    // Thêm sản phẩm vào set quà
async addProduct(
    giftSetId: number,
    dto: CreateGiftSetItemDto,
) {
    // Kiểm tra set quà
    const giftSet = await this.findOne(giftSetId);

    // Kiểm tra sản phẩm
    const product = await this.productRepository.findOne({
        where: { id: dto.productId },
    });

    if (!product) {
        throw new NotFoundException(
            'Không tìm thấy sản phẩm',
        );
    }

    // Kiểm tra sản phẩm đã có trong set quà chưa
    const existing = await this.giftSetItemRepository.findOne({
        where: {
            giftSetId,
            productId: dto.productId,
        },
    });

    if (existing) {
        throw new BadRequestException(
            'Sản phẩm đã tồn tại trong set quà',
        );
    }

    // Tạo liên kết
    const giftSetItem = this.giftSetItemRepository.create({
        giftSetId: giftSet.id,
        productId: product.id,
        quantity: dto.quantity,
    });

    return this.giftSetItemRepository.save(giftSetItem);
}

// Lấy danh sách sản phẩm trong set quà
async findItems(giftSetId: number) {
    // Kiểm tra set quà có tồn tại không
    await this.findOne(giftSetId);

    // Lấy danh sách sản phẩm trong set quà
    return this.giftSetItemRepository.find({
        where: {
            giftSetId,
        },
        relations: {
            product: true,
        },
        order: {
            id: 'ASC',
        },
    });
}

async updateProductQuantity(
    giftSetId: number,
    itemId: number,
    dto: UpdateGiftSetItemDto,
) {
    const giftSet = await this.giftSetRepository.findOne({
        where: { id: giftSetId },
    });

    if (!giftSet) {
        throw new NotFoundException('Không tìm thấy set quà');
    }

    const item = await this.giftSetItemRepository.findOne({
        where: {
            id: itemId,
            giftSetId,
        },
    });

    if (!item) {
        throw new NotFoundException(
            'Không tìm thấy sản phẩm trong set quà',
        );
    }

    item.quantity = dto.quantity ?? item.quantity;

    return this.giftSetItemRepository.save(item);
}

// Xóa sản phẩm khỏi set quà
async removeProduct(
    giftSetId: number,
    itemId: number,
) {
    // Kiểm tra set quà
    await this.findOne(giftSetId);

    // Tìm sản phẩm trong set quà
    const item = await this.giftSetItemRepository.findOne({
        where: {
            id: itemId,
            giftSetId,
        },
    });

    if (!item) {
        throw new NotFoundException(
            'Không tìm thấy sản phẩm trong set quà',
        );
    }

    // Xóa liên kết
    await this.giftSetItemRepository.remove(item);

    return {
        message: 'Xóa sản phẩm khỏi set quà thành công',
    };
}
}
