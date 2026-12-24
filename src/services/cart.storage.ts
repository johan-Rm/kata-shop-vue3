/** @file Persist validated cart snapshots and observe changes from other tabs. */
import type { CartItem } from "../types/cart";

const CART_STORAGE_KEY = "forma-cart-v1";

const isCartItem = (value: unknown): value is CartItem => {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.id === "number" &&
    Number.isSafeInteger(item.id) &&
    item.id > 0 &&
    typeof item.title === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    item.price >= 0 &&
    (item.thumbnail === undefined || typeof item.thumbnail === "string") &&
    typeof item.quantity === "number" &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0
  );
};

/** Read the saved cart, returning an empty list if absent and throwing on invalid data. */
export const readCart = (): CartItem[] => {
  const serialized = localStorage.getItem(CART_STORAGE_KEY);
  if (serialized === null) return [];
  const items: unknown = JSON.parse(serialized);
  if (
    !Array.isArray(items) ||
    !items.every(isCartItem) ||
    new Set(items.map((item) => item.id)).size !== items.length
  ) {
    throw new Error("Invalid saved cart");
  }
  return items;
};

/** Persist confirmed lines, propagating write failures for rollback. */
export const writeCart = (items: CartItem[]): void => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

/** Observe replacements and clears, report failed reads and return an unsubscribe function. */
export const subscribeCart = (
  callback: (items: CartItem[]) => void,
  onReadError: () => void,
): (() => void) => {
  const listener = (event: StorageEvent) => {
    if (event.key !== CART_STORAGE_KEY && event.key !== null) return;
    let items: CartItem[];
    try {
      if (event.storageArea !== window.localStorage) return;
      items = readCart();
    } catch {
      onReadError();
      return;
    }
    callback(items);
  };

  window.addEventListener("storage", listener);

  return () => {
    window.removeEventListener("storage", listener);
  };
};
