"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface CartProductInput {
  id: string;
  slug: string;
  name: string;
  price: number;
  unit?: string;
  image: string;
  badge?: string;
}

export interface CartItem extends CartProductInput {
  quantity: number;
}

export interface CustomerOrderInfo {
  name?: string;
  phone?: string;
  address?: string;
  referralCode?: string;
  note?: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (product: CartProductInput, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  formatOrderMessage: (customer?: CustomerOrderInfo) => string;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = "virgo_ulsa_cart_v2";

function formatCurrency(amount: number): string {
  return amount.toLocaleString("vi-VN") + "đ";
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addToCart = useCallback(
    (product: CartProductInput, quantity = 1) => {
      const qtyToAdd = Math.max(1, Math.floor(quantity));
      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.id === product.id);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + qtyToAdd,
          };
          return updated;
        }
        return [...prev, { ...product, quantity: qtyToAdd }];
      });
      setIsOpen(true);
    },
    []
  );

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: Math.floor(quantity) } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const formatOrderMessage = useCallback(
    (customer: CustomerOrderInfo = {}) => {
      const lines: string[] = [
        "🧁 ĐƠN ĐẶT BÁNH VIRGO ULSA",
        "--------------------------------",
      ];

      if (items.length === 0) {
        lines.push("(Chưa có sản phẩm trong giỏ)");
      } else {
        items.forEach((item, idx) => {
          const unitLabel = item.unit ? ` (${item.unit})` : "";
          const lineTotal = formatCurrency(item.price * item.quantity);
          lines.push(
            `${idx + 1}. ${item.name}${unitLabel} x${item.quantity} — ${lineTotal}`
          );
        });
      }

      lines.push("--------------------------------");
      lines.push(`💰 Tạm tính: ${formatCurrency(subtotal)}`);

      if (customer.name?.trim()) {
        lines.push(`👤 Khách hàng: ${customer.name.trim()}`);
      }
      if (customer.phone?.trim()) {
        lines.push(`📞 SĐT: ${customer.phone.trim()}`);
      }
      if (customer.address?.trim()) {
        lines.push(`📍 Địa chỉ / KTX / Lớp ULSA: ${customer.address.trim()}`);
      }
      if (customer.referralCode?.trim()) {
        lines.push(
          `🎁 Mã người giới thiệu (Tặng 1 cookies mềm): ${customer.referralCode.trim()}`
        );
      }
      if (customer.note?.trim()) {
        lines.push(`📝 Ghi chú: ${customer.note.trim()}`);
      }

      lines.push("--------------------------------");
      lines.push("Cảm ơn bạn đã ủng hộ Virgo ULSA ạ! 💖");

      return lines.join("\n");
    },
    [items, subtotal]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      totalItems,
      subtotal,
      openCart,
      closeCart,
      toggleCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      formatOrderMessage,
    }),
    [
      items,
      isOpen,
      totalItems,
      subtotal,
      openCart,
      closeCart,
      toggleCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      formatOrderMessage,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
