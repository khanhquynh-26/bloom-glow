import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { CreateCartsDto } from './dto/create-carts.dto';
import { UpdateCartsDto } from './dto/update-carts.dto';
import { ProductVariantEntity } from '../product-variants/entities/product-variant.entity';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(Cart)
    private readonly cartRepo: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepo: Repository<CartItem>,
    @InjectRepository(ProductVariantEntity)
    private readonly productVariantRepo: Repository<ProductVariantEntity>,
  ) {}

  async getCartByUser(userId: number): Promise<Cart> {
    let cart = await this.cartRepo.findOne({
      where: { userId },
      relations: [
        'items',
        'items.productVariant',
        'items.productVariant.product',
      ],
    });

    if (!cart) {
      cart = this.cartRepo.create({ userId, items: [] });
      await this.cartRepo.save(cart);
    }
    return cart;
  }

  async addToCart(dto: CreateCartsDto): Promise<Cart> {
    const variant = await this.productVariantRepo.findOne({
      where: { id: dto.productVariantId },
    });

    if (!variant) {
      throw new NotFoundException('Không tìm thấy biến thể sản phẩm');
    }

    if (variant.status !== 'active') {
      throw new NotFoundException('Sản phẩm hiện không kinh doanh');
    }

    const cart = await this.getCartByUser(dto.userId);

    const existingItem = cart.items.find(
      (item) => item.productVariantId === dto.productVariantId,
    );

    const currentQuantity = existingItem ? existingItem.quantity : 0;
    const totalQuantity = currentQuantity + dto.quantity;

    if (totalQuantity > variant.stock) {
      throw new NotFoundException(
        `Sản phẩm chỉ còn ${variant.stock} sản phẩm trong kho`,
      );
    }

    if (existingItem) {
      existingItem.quantity = totalQuantity;
      await this.cartItemRepo.save(existingItem);
    } else {
      const newItem = this.cartItemRepo.create({
        cartId: cart.id,
        productVariantId: dto.productVariantId,
        quantity: dto.quantity,
      });

      await this.cartItemRepo.save(newItem);
    }

    return this.getCartByUser(dto.userId);
  }

  async updateItemQuantity(
    itemId: number,
    dto: UpdateCartsDto,
  ): Promise<CartItem> {
    const item = await this.cartItemRepo.findOne({
      where: { id: itemId },
    });

    if (!item) {
      throw new NotFoundException(
        `Không tìm thấy sản phẩm #${itemId} trong giỏ`,
      );
    }

    const variant = await this.productVariantRepo.findOne({
      where: { id: item.productVariantId },
    });

    if (!variant) {
      throw new NotFoundException('Không tìm thấy biến thể sản phẩm');
    }

    if (dto.quantity > variant.stock) {
      throw new NotFoundException(
        `Sản phẩm chỉ còn ${variant.stock} sản phẩm trong kho`,
      );
    }

    item.quantity = dto.quantity;

    return this.cartItemRepo.save(item);
  }

  async removeItem(itemId: number): Promise<void> {
    const item = await this.cartItemRepo.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException(
        `Không tìm thấy sản phẩm #${itemId} trong giỏ`,
      );
    }
    await this.cartItemRepo.remove(item);
  }

  async clearCart(userId: number): Promise<void> {
    const cart = await this.getCartByUser(userId);
    if (cart.items.length > 0) {
      await this.cartItemRepo.remove(cart.items);
    }
  }
}
