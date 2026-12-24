/** @file Simulate cart writes with DummyJSON; local storage provides actual persistence. */
import type { CartItem } from "../types/cart";

const CARTS_API_URL = "https://dummyjson.com/carts";
const REQUEST_TIMEOUT_MS = 5_000;
const SAMPLE_USER_ID = 1;
const SAMPLE_CART_ID = 1;

/**
 * @param items Candidate lines to submit, or an empty list to simulate deletion.
 * @throws If the request fails, times out or returns a non-success status.
 */
export const confirmCart = async (items: CartItem[]): Promise<void> => {
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const response = items.length
    ? await fetch(`${CARTS_API_URL}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: SAMPLE_USER_ID,
          products: items.map(({ id, quantity }) => ({ id, quantity })),
        }),
        signal,
      })
    : await fetch(`${CARTS_API_URL}/${SAMPLE_CART_ID}`, {
        method: "DELETE",
        signal,
      });
  if (!response.ok)
    throw new Error(`Cart request failed (HTTP ${response.status})`);
};
