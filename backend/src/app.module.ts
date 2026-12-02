import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AddressesModule } from './addresses/addresses.module';
import { AiAssistantModule } from './ai-assistant/ai-assistant.module';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';

import { ProductsModule } from './products/products.module';
import { ProductVariantsModule } from './product-variants/product-variants.module';
import { CartsModule } from './carts/carts.module';
import { CategoriesModule } from './categories/categories.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    UsersModule,
    AuthModule,
    AddressesModule,
    AiAssistantModule,
    // Đăng ký module sản phẩm và giỏ hàng
    ProductsModule,
    ProductVariantsModule,
    CartsModule,
    CategoriesModule,
  ],
})
export class AppModule {}
