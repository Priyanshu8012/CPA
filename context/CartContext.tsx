"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import type { Product } from "@/data/products";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  totalGst: number;
  grandTotal: number;
  addToCart: (product: Product, quantity?: number) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const STORAGE_KEY = "chitranshu_pharma_cart_v1";
const EMPTY_CART: CartItem[] = [];
const DEFAULT_SNAPSHOT = "[]";

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? DEFAULT_SNAPSHOT;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function getServerSnapshot(): string {
  return DEFAULT_SNAPSHOT;
}

function writeCart(nextItems: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
  } catch {
    // Ignore storage write errors
  }
  emitChange();
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const items = useMemo<CartItem[]>(() => {
    if (!isAuthenticated) return EMPTY_CART;
    try {
      const parsed = JSON.parse(snapshot) as CartItem[];
      return Array.isArray(parsed) ? parsed : EMPTY_CART;
    } catch {
      return EMPTY_CART;
    }
  }, [snapshot, isAuthenticated]);

  const addToCart = (product: Product, quantity = 1): boolean => {
    if (!isAuthenticated) return false;
    if (!product.inStock || quantity <= 0) return false;
    const existing = items.find((item) => item.product.id === product.id);
    const next = existing
      ? items.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      : [...items, { product, quantity }];
    writeCart(next);
    return true;
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (!isAuthenticated) return;
    if (quantity <= 0) {
      writeCart(items.filter((item) => item.product.id !== productId));
      return;
    }
    writeCart(
      items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    if (!isAuthenticated) return;
    writeCart(items.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => writeCart([]);

  const totals = useMemo(() => {
    let totalItems = 0;
    let subtotal = 0;
    let totalGst = 0;

    for (const item of items) {
      totalItems += item.quantity;
      const lineTotal = item.product.ptr * item.quantity;
      subtotal += lineTotal;
      totalGst += (lineTotal * item.product.gstPercent) / 100;
    }

    return {
      totalItems,
      subtotal,
      totalGst,
      grandTotal: subtotal + totalGst,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
