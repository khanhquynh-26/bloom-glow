
export type ProductStatus = 'active' | 'inactive';

export type ProductOccasion =
  | 'birthday'
  | 'anniversary'
  | 'christmas'
  | 'confession'
  | 'special';

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;
  categoryId: number;
  imageUrl: string;
  occasion: ProductOccasion | null;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductQuery {
  keyword?: string;
  categoryId?: number;
  minPrice?: string;
  maxPrice?: string;
  status?: ProductStatus;
  occasion?: ProductOccasion;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}
