
import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

import { GiftSetEntity } from './gift-set.entity';
import { ProductEntity } from '../../products/entities/product.entity';

@Entity('gift_set_items')
export class GiftSetItemEntity {
    @PrimaryGeneratedColumn({
        name: 'id',
        type: 'int',
        unsigned: true,
    })
    id: number;

    @Column({
        name: 'gift_set_id',
        type: 'int',
        unsigned: true,
    })
    giftSetId: number;

    @Column({
        name: 'product_id',
        type: 'int',
        unsigned: true,
    })
    productId: number;

    @Column({
        name: 'quantity',
        type: 'int',
        default: 1,
    })
    quantity: number;

    @CreateDateColumn({
        name: 'created_at',
        type: 'datetime',
    })
    createdAt: Date;

    @UpdateDateColumn({
        name: 'updated_at',
        type: 'datetime',
    })
    updatedAt: Date;

    @ManyToOne(
        () => GiftSetEntity,
        { onDelete: 'CASCADE' },
    )
    @JoinColumn({ name: 'gift_set_id' })
    giftSet: GiftSetEntity;

    @ManyToOne(
        () => ProductEntity,
        { onDelete: 'CASCADE' },
    )
    @JoinColumn({ name: 'product_id' })
    product: ProductEntity;
}