<script setup lang="ts">
/** @file Render catalog and cart thumbnails with a source-specific fallback. */
const EAGER_IMAGE_COUNT = 4;
const props = defineProps<{
  src?: string;
  index?: number;
  compact?: boolean;
}>();
const failed = ref(false);
watch(
  () => props.src,
  () => {
    failed.value = false;
  },
);
</script>
<template>
  <span
    v-if="failed || !src"
    class="grid aspect-square place-items-center text-center text-sm text-[#514a66]"
    >Image indisponible</span
  >
  <!-- Accessibility: The adjacent product name identifies this thumbnail, so it is not announced twice. -->
  <img
    v-else
    :src="src"
    @error="failed = true"
    alt=""
    width="300"
    height="300"
    :loading="
      index !== undefined && index < EAGER_IMAGE_COUNT ? 'eager' : 'lazy'
    "
    :fetchpriority="index === 0 ? 'high' : 'auto'"
    class="aspect-square w-full object-contain"
    :class="compact ? 'p-1' : 'p-5 sm:p-8'"
  />
</template>
