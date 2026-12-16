"use client";

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { getProductSku } from "@/lib/shop-helpers";
import type { Product } from "@/types/database";

const STORAGE_KEY = "ruaxe24h_cart:v1";
const EMPTY_CART: readonly CartItem[] = [];

export interface CartItem {
  id: string; slug: string; sku: string; name: string;
  price: number; priceLabel: string; imagePublicId: string | null; quantity: number;
}

interface CartContextValue {
  items: readonly CartItem[]; totalCount: number; subtotal: number;
  hasContactPrice: boolean; isOpen: boolean;
  addItem: (product: Product, qty?: number) => void;
  updateQty: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void; openCart: () => void; closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: readonly CartItem[] = EMPTY_CART;

function readCartSnapshot(): readonly CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) return (cachedItems = EMPTY_CART);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return (cachedItems = EMPTY_CART);
    cachedItems = parsed
      .filter((i): i is CartItem => Boolean(i && typeof i.id === "string" && typeof i.name === "string"))
      .map((i) => ({
        id: i.id, slug: String(i.slug ?? ""), sku: String(i.sku ?? ""), name: i.name,
        price: typeof i.price === "number" && i.price > 0 ? i.price : 0,
        priceLabel: String(i.priceLabel ?? "Liên hệ báo giá"),
        imagePublicId: typeof i.imagePublicId === "string" ? i.imagePublicId : null,
        quantity: Math.max(1, Math.min(99, Math.round(Number(i.quantity) || 1))),
      }));
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function writeCart(next: readonly CartItem[]) {
  cachedItems = next;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage hoặc đầy dung lượng.
  }
  listeners.forEach((fn) => fn());
}

function subscribeCart(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) listener(); };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, readCartSnapshot, () => EMPTY_CART);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback((product: Product, qty = 1) => {
    const step = Math.max(1, Math.min(99, Math.round(qty)));
    const price = typeof product.price === "number" && product.price > 0 ? product.price : 0;
    const prev = readCartSnapshot();
    const idx = prev.findIndex((i) => i.id === product.id);
    const next = idx >= 0
      ? prev.map((item, i) => (i === idx ? { ...item, quantity: Math.min(99, item.quantity + step) } : item))
      : [...prev, {
          id: product.id, slug: product.slug, sku: getProductSku(product), name: product.name,
          price, priceLabel: price > 0 ? "" : product.price_label?.trim() || "Liên hệ báo giá",
          imagePublicId: product.image_public_id, quantity: step,
        }];
    writeCart(next);
    setIsOpen(true);
  }, []);

  const updateQty = useCallback((id: string, delta: number) => {
    writeCart(
      readCartSnapshot()
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    writeCart(readCartSnapshot().filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => writeCart(EMPTY_CART), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    let totalCount = 0;
    let subtotal = 0;
    let hasContactPrice = false;
    for (const item of items) {
      totalCount += item.quantity;
      if (item.price > 0) subtotal += item.price * item.quantity;
      else hasContactPrice = true;
    }
    return {
      items, totalCount, subtotal, hasContactPrice, isOpen,
      addItem, updateQty, removeItem, clearCart, openCart, closeCart,
    };
  }, [items, isOpen, addItem, updateQty, removeItem, clearCart, openCart, closeCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart phải được dùng bên trong CartProvider.");
  return ctx;
}
