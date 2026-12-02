import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    ParseIntPipe,
} from '@nestjs/common';

import { GiftSetsService } from './gift-sets.service';
import { CreateGiftSetItemDto } from './dto/create-gift-set-item.dto';
import { CreateGiftSetDto } from './dto/create-gift-sets.dto';
import { UpdateGiftSetDto } from './dto/update-gift-sets.dto';
import { UpdateGiftSetItemDto } from './dto/update-gift-set-item.dto';


@Controller('gift-sets')
export class GiftSetsController {
    constructor(
        private readonly giftSetsService: GiftSetsService,
    ) {}

    // Lấy tất cả set quà
    @Get()
    findAll() {
        return this.giftSetsService.findAll();
    }

    // Lấy chi tiết set quà
    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.giftSetsService.findOne(id);
    }

    // Tạo set quà
    @Post()
    create(@Body() dto: CreateGiftSetDto) {
        return this.giftSetsService.create(dto);
    }

    // Cập nhật set quà
    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateGiftSetDto,
    ) {
        return this.giftSetsService.update(id, dto);
    }

    // Xóa set quà
    @Delete(':id')
    remove(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.giftSetsService.remove(id);
    }

    // Thêm sản phẩm vào set quà
    @Post(':id/items')
    addProduct(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: CreateGiftSetItemDto,
    ) {
        return this.giftSetsService.addProduct(id, dto);
    }

// Lấy danh sách sản phẩm trong set quà
@Get(':id/items')
findItems(
    @Param('id', ParseIntPipe) id: number,
) {
    return this.giftSetsService.findItems(id);
}

// Cập nhật số lượng sản phẩm trong set quà
@Patch(':id/items/:itemId')
updateProductQuantity(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() dto: UpdateGiftSetItemDto,
) {
    return this.giftSetsService.updateProductQuantity(
        id,
        itemId,
        dto,
    );
}

// Xóa sản phẩm khỏi set quà
@Delete(':id/items/:itemId')
removeProduct(
    @Param('id', ParseIntPipe) id: number,
    @Param('itemId', ParseIntPipe) itemId: number,
) {
    return this.giftSetsService.removeProduct(id, itemId);
}

}
