
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type {
  CartItemWithProduct,
  Product,
  CartSummary,
} from '../types';

import { useAuth } from './AuthContext';
import cartService from '../services/cart.service';
import Toast from '../components/common/Toast';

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
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<
    'success' | 'error' | 'warning'
  >('success');

  const showToast = useCallback(
    (
      message: string,
      type: 'success' | 'error' | 'warning' = 'success'
    ) => {
      setToastMessage(message);
      setToastType(type);
    },
    []
  );

  const closeToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  // Tải giỏ hàng của người dùng
  const loadCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }

    try {
      const cart = await cartService.getMyCart(user.id);
      setItems((cart.items ?? []) as CartItemWithProduct[]);
    } catch (error) {
      console.error('Không thể tải giỏ hàng:', error);
      setItems([]);
    }
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Thêm sản phẩm vào giỏ hàng
  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      if (!user) {
        showToast(
          'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.',
          'warning'
        );
        return;
      }

      if (!Number.isInteger(quantity) || quantity <= 0) {
        showToast('Số lượng sản phẩm không hợp lệ.', 'warning');
        return;
      }

      if (product.stock <= 0) {
        showToast('Sản phẩm hiện đã hết hàng.', 'warning');
        return;
      }

      try {
        // Tìm biến thể đang hoạt động của sản phẩm
        const variants = await cartService.getProductVariants();

        const variant = variants.find(
          (item) =>
            item.productId === product.id &&
            item.status === 'active'
        );

        if (!variant) {
          showToast(
            'Sản phẩm chưa có biến thể. Vui lòng liên hệ quản trị viên.',
            'warning'
          );
          return;
        }

        // Lấy giỏ hàng hiện tại
        const cart = await cartService.getMyCart(user.id);

        const existingItem = (cart.items ?? []).find(
          (item) => item.productVariantId === variant.id
        );

        const currentQuantity = existingItem
          ? existingItem.quantity
          : 0;

        const totalQuantity = currentQuantity + quantity;

        if (totalQuantity > variant.stock) {
          showToast(
            `Sản phẩm chỉ còn ${variant.stock} sản phẩm trong kho.`,
            'warning'
          );
          return;
        }

        // Gọi API thêm sản phẩm
        const updatedCart = await cartService.addItem(
          user.id,
          variant.id,
          quantity
        );

        setItems((updatedCart.items ?? []) as CartItemWithProduct[]);

        showToast(
          'Sản phẩm đã được thêm vào giỏ hàng của bạn.',
          'success'
        );
      } catch (error) {
        console.error('Lỗi thêm vào giỏ hàng:', error);
        showToast(
          'Không thể thêm sản phẩm. Vui lòng thử lại.',
          'error'
        );
      }
    },
    [user, showToast]
  );

  // Cập nhật số lượng
  const updateQuantity = useCallback(
    async (cartItemId: number, quantity: number) => {
      try {
        if (!Number.isInteger(quantity)) {
          showToast('Số lượng không hợp lệ.', 'warning');
          return;
        }

        if (quantity <= 0) {
          await cartService.removeItem(cartItemId);
          await loadCart();
          return;
        }

        await cartService.updateItem(cartItemId, quantity);
        await loadCart();
      } catch (error) {
        console.error('Lỗi cập nhật số lượng:', error);
        showToast(
          'Không thể cập nhật số lượng. Vui lòng kiểm tra tồn kho.',
          'error'
        );
      }
    },
    [loadCart, showToast]
  );

  // Xóa một sản phẩm khỏi giỏ
  const removeFromCart = useCallback(
    async (cartItemId: number) => {
      try {
        await cartService.removeItem(cartItemId);
        await loadCart();
        showToast('Đã xóa sản phẩm khỏi giỏ hàng.', 'success');
      } catch (error) {
        console.error('Lỗi xóa sản phẩm:', error);
        showToast(
          'Không thể xóa sản phẩm khỏi giỏ hàng.',
          'error'
        );
      }
    },
    [loadCart, showToast]
  );

  // Xóa toàn bộ giỏ hàng
  const clearCart = useCallback(async () => {
    if (!user) {
      setItems([]);
      return;
    }

    try {
      await cartService.clearCart(user.id);
      setItems([]);
    } catch (error) {
      console.error('Lỗi xóa giỏ hàng:', error);
      showToast('Không thể xóa giỏ hàng.', 'error');
    }
  }, [user, showToast]);

  // Tính tổng số lượng và tổng tiền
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
      totalAmount,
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
        clearCart,
      }}
    >
      {children}

      {toastMessage && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={closeToast}
        />
      )}
    </CartContext.Provider>
  );
}
