<script setup lang="ts">
const paths = {
  enter: "M20 5v10H4m6-6-6 6 6 6",
  cart: "M2 3h3l3 12h11l3-9H6 M9 20h.01 M18 20h.01",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  close: "m6 6 12 12 M18 6 6 18",
  trash: "M3 6h18 M9 6V3h6v3 M5 6l1 14h12l1-14 M10 10v6 M14 10v6",
  retry: "M20 4v5h-5 M20 9a8 8 0 1 0 0 6",
  down: "M12 5v14 m-6-6 6 6 6-6",
  check: "m5 12 4 4L19 6",
  alert: "M12 3 2 21h20L12 3Z M12 9v5 M12 17h.01",
};

defineProps<{ name: keyof typeof paths }>();
</script>

<template>
  <!-- Accessibility: Decorative icons are not announced and never receive focus. -->
  <svg
    class="size-4 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="paths[name]" />
  </svg>
</template>
