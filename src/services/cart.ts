/** @file Apply cart operations independently of storage and network state. */
import type { CartAction, CartItem } from "../types/cart";

/**
 * @param items Current cart lines, left unchanged.
 * @param action Operation to apply to the targeted product.
 * @returns A new cart with at least one unit per remaining line.
 */
export const applyCartAction = (
  items: CartItem[],
  action: CartAction,
): CartItem[] => {
  if (action.type === "add") {
    const { id, title, price, thumbnail } = action.product;
    if (!items.some((item) => item.id === id)) {
      return [...items, { id, title, price, thumbnail, quantity: 1 }];
    }
    return items.map((item) =>
      item.id === id
        ? {
            ...item,
            thumbnail: thumbnail ?? item.thumbnail,
            quantity: item.quantity + 1,
          }
        : item,
    );
  }
  if (action.type === "remove") {
    return items.filter((item) => item.id !== action.id);
  }
  return items.map((item) =>
    item.id === action.id
      ? { ...item, quantity: Math.max(1, item.quantity + action.delta) }
      : item,
  );
};

/** Round the unit price to cents before multiplying by the quantity. */
export const subtotalInCents = (item: CartItem): number =>
  Math.round(item.price * 100) * item.quantity;

/** Sum line subtotals in integer cents, returning zero for an empty cart. */
export const totalInCents = (items: readonly CartItem[]): number =>
  items.reduce((sum, item) => sum + subtotalInCents(item), 0);
