import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { CartsService } from './carts.service';
import { CartsController } from './carts.controller';
import { ProductVariantEntity } from '../product-variants/entities/product-variant.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Cart, CartItem, ProductVariantEntity])],
  controllers: [CartsController],
  providers: [CartsService],
  exports: [CartsService, TypeOrmModule],
})
export class CartsModule {}