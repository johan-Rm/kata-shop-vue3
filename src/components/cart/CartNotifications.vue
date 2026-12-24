<script setup lang="ts">
/** @file Announce cart updates outside the dialog. */
defineProps<{ added?: string | null; error?: string | null }>();
</script>

<template>
  <div class="pointer-events-none grid max-w-full justify-items-end gap-2">
    <!-- Accessibility: Announce confirmations politely and errors as alerts. -->
    <div role="status">
      <Transition name="cart-notice">
        <p
          v-if="added"
          class="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm text-white shadow-lg"
        >
          <AppIcon name="check" />
          {{ added }}
        </p>
      </Transition>
    </div>
    <Transition name="cart-notice">
      <p
        v-if="error"
        role="alert"
        class="flex items-center gap-2 rounded-lg bg-red-800 px-4 py-3 text-sm text-white shadow-lg"
      >
        <AppIcon name="alert" />
        {{ error }}
      </p>
    </Transition>
  </div>
</template>
