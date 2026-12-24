<script setup lang="ts">
/** @file Provide shared navigation, connectivity announcements and cart controls around page content. */
import { cartUpdateKey } from "../composables/useCart";

defineOptions({ name: "DefaultLayout" });

const { items, count, error, added, update } = useCart();
const offline = useConnectivity();
const reconnected = ref(false);
watch(offline, (isOffline) => {
  reconnected.value = !isOffline;
});
const cartOpen = ref(false);
provide(cartUpdateKey, update);
</script>

<template>
  <div class="mx-auto max-w-7xl px-5 pb-12 text-secondary sm:px-10">
    <!-- Accessibility: Skip the header and move keyboard focus to the main content. -->
    <SkipLink />

    <!-- Header -->
    <header
      class="flex items-center justify-between gap-4 border-b border-black/10 bg-white py-5 sticky top-0 z-10"
    >
      <div data-section="logo">
        <AppLogo />
      </div>

      <div data-section="cart">
        <CartButton :count="count" :open="cartOpen" @open="cartOpen = true" />
      </div>

      <CartNotifications
        v-if="!cartOpen"
        data-section="cart-notifications"
        class="absolute top-full right-0 mt-2"
        :added="added"
        :error="error"
      />
    </header>

    <!-- Offline banner -->
    <!-- Accessibility: Keep the live region mounted to announce connectivity changes. -->
    <section data-section="offline-banner" role="status">
      <OfflineBanner v-if="offline" class="my-3" />
      <span v-else-if="reconnected" class="sr-only">Connexion rétablie.</span>
    </section>

    <!-- Page content -->
    <main id="main-content" tabindex="-1">
      <slot />
    </main>

    <!-- Cart drawer -->
    <CartDrawer
      v-model="cartOpen"
      :items="items"
      :offline="offline"
      :added="added"
      :error="error"
      @update="update"
    />
  </div>
</template>
