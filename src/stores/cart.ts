/** @file Derive the optimistic cart from confirmed lines and pending operations. */
import { defineStore } from "pinia";
import { applyCartAction } from "../services/cart";
import type { CartAction, CartItem } from "../types/cart";

export const useCartStore = defineStore("cart", {
  state: () => ({
    confirmed: [] as CartItem[],
    pending: [] as { id: number; action: CartAction }[],
    nextId: 0,
    error: "",
  }),
  getters: {
    items: ({ confirmed, pending }) =>
      pending.reduce(
        (items, { action }) => applyCartAction(items, action),
        confirmed,
      ),
    count(): number {
      return this.items.reduce((total, item) => total + item.quantity, 0);
    },
  },
  actions: {
    /** Replace the persisted baseline without dropping pending operations. */
    setConfirmed(items: CartItem[]) {
      this.confirmed = items;
    },
    /** Set the user-facing error, or clear it with an empty string. */
    setError(message: string) {
      this.error = message;
    },
    /** Queue an optimistic operation and return its mutation ID. */
    enqueue(action: CartAction) {
      const id = this.nextId++;
      this.error = "";
      this.pending.push({ id, action });
      return id;
    },
    /** Apply only this operation to the latest confirmed lines. */
    candidate(id: number) {
      const entry = this.pending.find((entry) => entry.id === id);
      if (!entry) throw new Error("Missing pending cart action");
      return applyCartAction(this.confirmed, entry.action);
    },
    /** Commit persisted lines and retire the corresponding operation. */
    confirm(id: number, items: CartItem[]) {
      this.confirmed = items;
      this.pending = this.pending.filter((entry) => entry.id !== id);
    },
    /** Roll back only the failed operation. */
    reject(id: number) {
      this.pending = this.pending.filter((entry) => entry.id !== id);
      this.error = "La modification du panier a échoué. Réessayez.";
    },
  },
});
