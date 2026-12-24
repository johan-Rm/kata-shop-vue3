<script setup lang="ts">
/** @file Isolate cart rendering errors from the gallery. */
const failed = ref(false);

onErrorCaptured((error) => {
  failed.value = true;
  console.error("Could not display the cart", error);
  return false;
});
</script>

<template>
  <!-- Accessibility: Announce unexpected cart errors without moving focus. -->
  <p v-if="failed" role="alert" class="mt-3 text-red-800">
    Impossible d’afficher le panier. Rechargez la page.
  </p>
  <slot v-else />
</template>
