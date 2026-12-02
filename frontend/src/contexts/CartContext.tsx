import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';

import type {
  CartItemWithProduct,
  Product,
  CartSummary,
} from '../types';

import { useAuth } from './AuthContext';
import cartService from '../services/cart.service';

interface CartContextType {
  items: CartItemWithProduct[];
  totalItems: number;
  totalAmount: number;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (cartItemId: number, quantity: number) => void;
  removeFromCart: (cartItemId: number) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextType | undefined>(
  undefined
);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const { user } = useAuth();

  const [items, setItems] = useState<CartItemWithProduct[]>([]);

  const loadCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }

    try {
      const cart = await cartService.getMyCart(user.id);
      setItems(cart.items as CartItemWithProduct[]);
    } catch (error) {
      console.error('Không thể tải giỏ hàng:', error);
    }
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      if (!user) {
        alert('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng.');
        return;
      }

      if (quantity <= 0 || product.stock <= 0) {
        alert('Sản phẩm hiện đã hết hàng.');
        return;
      }

      try {
        const variants = await cartService.getProductVariants();

        const variant = variants.find(
          (item) => item.productId === product.id && item.status === 'active'
        );

        if (!variant) {
          alert('Không tìm thấy biến thể của sản phẩm này.');
          return;
        }

        const cart = await cartService.getMyCart(user.id);

        const existingItem = cart.items.find(
          (item) => item.productVariantId === variant.id
        );

        const currentQuantity = existingItem
          ? existingItem.quantity
          : 0;

        if (currentQuantity + quantity > variant.stock) {
          alert(`Sản phẩm chỉ còn ${variant.stock} sản phẩm trong kho.`);
          return;
        }

        const updatedCart = await cartService.addItem(
          user.id,
          variant.id,
          quantity
        );

        setItems(updatedCart.items as CartItemWithProduct[]);
        alert('Đã thêm sản phẩm vào giỏ hàng!');
      } catch (error) {
        console.error('Lỗi thêm vào giỏ hàng:', error);
        alert('Không thể thêm sản phẩm. Vui lòng thử lại.');
      }
    },
    [user]
  );

  const updateQuantity = useCallback(
    async (cartItemId: number, quantity: number) => {
      if (quantity <= 0) {
        await cartService.removeItem(cartItemId);
        await loadCart();
        return;
      }

      try {
        await cartService.updateItem(cartItemId, quantity);
        await loadCart();
      } catch (error) {
        console.error('Lỗi cập nhật số lượng:', error);
        alert('Không thể cập nhật số lượng. Vui lòng kiểm tra tồn kho.');
      }
    },
    [loadCart]
  );

  const removeFromCart = useCallback(
    async (cartItemId: number) => {
      try {
        await cartService.removeItem(cartItemId);
        await loadCart();
      } catch (error) {
        console.error('Lỗi xóa sản phẩm:', error);
        alert('Không thể xóa sản phẩm khỏi giỏ hàng.');
      }
    },
    [loadCart]
  );

  const clearCart = useCallback(async () => {
    if (!user) return;

    try {
      await cartService.clearCart(user.id);
      setItems([]);
    } catch (error) {
      console.error('Lỗi xóa giỏ hàng:', error);
      alert('Không thể xóa giỏ hàng.');
    }
  }, [user]);

  const summary = useMemo<CartSummary>(() => {
    const totalItems = items.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const totalAmount = items.reduce(
      (total, item) =>
        total +
        Number(item.productVariant?.price ?? 0) * item.quantity,
      0
    );

    return {
      totalItems,
      totalAmount
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems: summary.totalItems,
        totalAmount: summary.totalAmount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
