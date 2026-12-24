/** @file Define persisted cart lines and the actions accepted by the cart. */
import type { Product } from "./product";

/** A product snapshot with its purchased quantity. */
export interface CartItem extends Pick<Product, "id" | "title" | "price"> {
  thumbnail?: string;
  quantity: number;
}

/** Add a product, adjust its quantity by one or remove it. */
export type CartAction =
  | {
      type: "add";
      product: Pick<CartItem, "id" | "title" | "price" | "thumbnail">;
    }
  | { type: "change"; id: number; delta: -1 | 1 }
  | { type: "remove"; id: number };
