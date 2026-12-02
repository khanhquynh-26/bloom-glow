
import api from './api';
import type { Cart, CartItem, ProductVariant } from '../types';

export interface CartResponse extends Cart {
  items: CartItem[];
}

const cartService = {
  async getMyCart(userId: number): Promise<CartResponse> {
    const response = await api.get<CartResponse>(
      `/carts/user/${userId}`
    );
    return response.data;
  },

  async getProductVariants(): Promise<ProductVariant[]> {
    const response = await api.get<ProductVariant[]>(
      '/product-variants'
    );
    return response.data;
  },

  async addItem(
    userId: number,
    productVariantId: number,
    quantity: number
  ): Promise<CartResponse> {
    const response = await api.post<CartResponse>('/carts/items', {
      userId,
      productVariantId,
      quantity
    });
    return response.data;
  },

  async updateItem(
    itemId: number,
    quantity: number
  ): Promise<CartItem> {
    const response = await api.patch<CartItem>(
      `/carts/items/${itemId}`,
      { quantity }
    );
    return response.data;
  },

  async removeItem(itemId: number): Promise<void> {
    await api.delete(`/carts/items/${itemId}`);
  },

  async clearCart(userId: number): Promise<void> {
    await api.delete(`/carts/user/${userId}`);
  }
};

export default cartService;
