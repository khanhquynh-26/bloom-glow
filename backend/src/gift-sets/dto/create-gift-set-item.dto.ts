
import {
    IsInt,
    IsNotEmpty,
    Min,
} from 'class-validator';

export class CreateGiftSetItemDto {
    @IsInt()
    @IsNotEmpty()
    @Min(1)
    productId: number;

    @IsInt()
    @Min(1)
    quantity: number;
}
