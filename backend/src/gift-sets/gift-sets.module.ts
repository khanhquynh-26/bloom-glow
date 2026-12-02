import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GiftSetEntity } from './entities/gift-set.entity';
import { GiftSetItemEntity } from './entities/gift-set-item.entity';
import { GiftSetsController } from './gift-sets.controller';
import { GiftSetsService } from './gift-sets.service';

import { ProductEntity } from '../products/entities/product.entity';


@Module({
    imports: [
        TypeOrmModule.forFeature([
        GiftSetEntity,
        GiftSetItemEntity,
        ProductEntity,
    ]),

    ],
    controllers: [
        GiftSetsController,
    ],
    providers: [
        GiftSetsService,
    ],
    exports: [
        GiftSetsService,
    ],
})
export class GiftSetsModule {}
