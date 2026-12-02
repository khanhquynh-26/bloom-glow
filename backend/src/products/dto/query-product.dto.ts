import {
  IsOptional,
  IsString,
  IsInt,
  IsIn,
  IsNumber,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';

export class QueryProductDto {
  @IsOptional()
  @IsString()
  keyword?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsIn(['active', 'inactive'])
  status?: 'active' | 'inactive';

  @IsOptional()
  @IsIn(['birthday', 'christmas', 'confession', 'anniversary', 'special'])
  occasion?:
    | 'birthday'
    | 'christmas'
    | 'confession'
    | 'anniversary'
    | 'special';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsIn(['createdAt', 'updatedAt', 'name', 'price'])
  sortBy?: 'createdAt' | 'updatedAt' | 'name' | 'price';

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC';
}
