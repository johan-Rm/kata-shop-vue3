<script setup lang="ts">
/** @file Manage the native dialog and preload cart content when the browser is idle. */
import type { CartAction, CartItem } from "../../types/cart";

const loadShoppingCart = () => import("./ShoppingCart.vue");
const AsyncShoppingCart = defineAsyncComponent({
  loader: loadShoppingCart,
  loadingComponent: {
    render: () => h("p", { role: "status" }, "Chargement du panier…"),
  },
});

const PRELOAD_TIMEOUT_MS = 2_000;
let cancelPreload: (() => void) | undefined;

onMounted(() => {
  // Opening the dialog still imports the module immediately if idle time hasn't arrived.
  const preload = () => void loadShoppingCart().catch(() => undefined);
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(preload, {
      timeout: PRELOAD_TIMEOUT_MS,
    });
    cancelPreload = () => window.cancelIdleCallback(id);
  } else {
    const id = setTimeout(preload, PRELOAD_TIMEOUT_MS);
    cancelPreload = () => clearTimeout(id);
  }
});
onUnmounted(() => cancelPreload?.());

const open = defineModel<boolean>({ required: true });
defineProps<{
  items: CartItem[];
  offline: boolean;
  added?: string | null;
  error?: string | null;
}>();
const emit = defineEmits<{ update: [action: CartAction] }>();
const opened = ref(false);
const cartDialog = useTemplateRef("cartDialog");

watch(open, (value) => {
  if (value) {
    // Accessibility: Native modal behavior contains focus, supports Escape and restores focus on close.
    cartDialog.value?.showModal();
    opened.value = true;
  } else {
    cartDialog.value?.close();
  }
});
</script>

<template>
  <!-- Accessibility: Name the modal using its visible heading. -->
  <dialog
    id="shopping-cart"
    ref="cartDialog"
    aria-labelledby="shopping-cart-title"
    class="cart-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md overflow-y-auto bg-[#faf8ff] text-secondary shadow-xl backdrop:bg-black/40"
    @close="open = false"
    @click.self="cartDialog?.close()"
  >
    <div class="relative min-h-full p-5 pt-16 sm:p-6 sm:pt-16">
      <!-- Accessibility: Give the modal a predictable initial focus target. -->
      <button
        type="button"
        autofocus
        class="absolute top-4 right-5 min-h-8 px-3 py-1.5 text-xs font-semibold"
        @click="cartDialog?.close()"
      >
        <AppIcon name="close" />
        Fermer
      </button>
      <h2 id="shopping-cart-title" class="text-xl font-bold">Votre panier</h2>
      <p v-if="offline" class="mt-2 text-sm">
        Panier en lecture seule hors ligne.
      </p>
      <!-- Accessibility: Announce failures as alerts and confirmations as polite status updates. -->
      <Transition name="cart-notice">
        <p
          v-if="error && open"
          role="alert"
          class="mb-3 flex items-center gap-2 text-sm text-red-800"
        >
          <AppIcon name="alert" />
          {{ error }}
        </p>
      </Transition>
      <div role="status">
        <Transition name="cart-notice">
          <p v-if="added && open" class="mb-3 flex items-center gap-2 text-sm">
            <AppIcon name="check" />
            {{ added }}
          </p>
        </Transition>
      </div>
      <CartErrorBoundary v-if="opened">
        <AsyncShoppingCart
          :items="items"
          :offline="offline"
          @update="emit('update', $event)"
        />
      </CartErrorBoundary>
    </div>
  </dialog>
</template>

<style scoped src="../../assets/css/cart-drawer.css"></style>
