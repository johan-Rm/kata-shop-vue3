/** @file Coordinate optimistic cart mutations, local persistence and notifications. */
import type { InjectionKey } from "vue";
import { onlineManager, useMutation } from "@tanstack/vue-query";
import { storeToRefs } from "pinia";
import { confirmCart } from "../services/cart.api";
import { readCart, writeCart, subscribeCart } from "../services/cart.storage";
import { useCartStore } from "../stores/cart";
import type { CartAction } from "../types/cart";

const NOTICE_DURATION_MS = 3_500;
const RESTORE_ERROR = "Impossible de restaurer le panier enregistré.";
const SYNC_ERROR = "Impossible de synchroniser le panier.";

export const cartUpdateKey: InjectionKey<(action: CartAction) => void> =
  Symbol("cart update");

/**
 * Restore the cart on mount and serialize updates within this tab.
 * Tabs share snapshots, not a queue: a late write can overwrite another tab's changes.
 */
export const useCart = () => {
  const cart = useCartStore();
  const { items, count, error } = storeToRefs(cart);

  const added = ref("");
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;
  let unsubscribeCart: (() => void) | undefined;

  let disposed = false;

  onMounted(() => {
    unsubscribeCart = subscribeCart(
      (items) => {
        cart.setConfirmed(items);
        if (cart.error === RESTORE_ERROR || cart.error === SYNC_ERROR)
          cart.setError("");
      },
      () => cart.setError(SYNC_ERROR),
    );
    try {
      cart.setConfirmed(readCart());
    } catch {
      cart.setError(RESTORE_ERROR);
    }
  });

  onUnmounted(() => {
    disposed = true;
    clearTimeout(noticeTimer);
    unsubscribeCart?.();
  });

  const { mutate } = useMutation({
    scope: { id: "cart" },
    retry: false,
    networkMode: "always",
    mutationFn: async ({ id, action }: { id: number; action: CartAction }) => {
      const items = cart.candidate(id);
      await confirmCart(items);
      writeCart(items);
      cart.confirm(id, items);
      if (!disposed && action.type === "add") {
        added.value = `${action.product.title} ajouté au panier.`;
        clearTimeout(noticeTimer);
        noticeTimer = setTimeout(() => (added.value = ""), NOTICE_DURATION_MS);
      }
    },
    onError: (_error, { id }) => cart.reject(id),
  });

  return {
    items,
    count,
    error,
    added,
    update: (action: CartAction) => {
      if (onlineManager.isOnline())
        mutate({ id: cart.enqueue(action), action });
    },
  };
};
