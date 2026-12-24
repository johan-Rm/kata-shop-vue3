<script setup lang="ts">
/** @file Open the cart dialog and announce its item count. */
defineProps<{ count: number; open: boolean }>();
defineEmits<{ open: [] }>();
</script>

<template>
  <!-- Accessibility: Expose the controlled dialog and its open state. -->
  <button
    type="button"
    aria-haspopup="dialog"
    :aria-expanded="open"
    aria-controls="shopping-cart"
    class="px-4 py-2 text-sm font-semibold"
    @click="$emit('open')"
  >
    <AppIcon name="cart" />
    Panier
    <!-- Accessibility: Announce cart count changes without moving focus. -->
    <span
      aria-live="polite"
      class="inline-grid min-w-8 place-items-center tabular-nums"
    >
      <Transition name="cart-count">
        <span
          :key="count"
          class="col-start-1 row-start-1 rounded-full bg-secondary/25 px-1.5"
          >({{ count }})</span
        >
      </Transition>
    </span>
  </button>
</template>

<style scoped src="../../assets/css/cart-button.css"></style>
