import type { Product } from './product.types';

export interface Cart {
  id: number;
  userId: number;
  createdAt: string;
  updatedAt?: string;
  items?: CartItem[];
}

export interface ProductVariant {
  id: number;
  productId: number;
  name: string;
  price: string;
  stock: number;
  status: 'active' | 'inactive';
  product?: Product;
}

export interface CartItem {
  id: number;
  cartId: number;
  productVariantId: number;
  quantity: number;
  productVariant?: ProductVariant;
}

// Dữ liệu bổ sung để hiển thị sản phẩm trong giao diện giỏ hàng.
// Không thay thế cấu trúc CartItem dùng khi trao đổi với Backend.
export interface CartItemWithProduct extends CartItem {
  product?: Product;
}

export interface CartSummary {
  totalItems: number;
  totalAmount: number;
}
