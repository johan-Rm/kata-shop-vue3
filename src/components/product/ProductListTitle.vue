<script setup lang="ts">
/** @file Render the catalog title and animate the visible count after hydration. */
const COUNTER_ANIMATION_DURATION_MS = 350;

const props = defineProps<{ total?: number }>();
const displayedTotal = ref(props.total ?? 0);

onMounted(() => {
  let hasDisplayedTotal = false;

  watch(
    () => props.total,
    (total, _, onCleanup) => {
      if (total === undefined) return;

      const from = hasDisplayedTotal ? displayedTotal.value : 0;
      hasDisplayedTotal = true;

      if (
        from === total ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        displayedTotal.value = total;
        return;
      }

      const start = performance.now();
      displayedTotal.value = from;
      let frame: number;

      const animate = (now: number) => {
        const progress = Math.min(
          (now - start) / COUNTER_ANIMATION_DURATION_MS,
          1,
        );
        displayedTotal.value = Math.round(from + (total - from) * progress);
        if (progress < 1) frame = requestAnimationFrame(animate);
      };

      frame = requestAnimationFrame(animate);
      onCleanup(() => cancelAnimationFrame(frame));
    },
    { immediate: true },
  );
});
</script>

<template>
  <h1 class="text-4xl font-bold tracking-tight sm:text-5xl">
    Tous les
    <span class="title-accent relative inline-block">produits</span>
    <template v-if="total !== undefined">
      <!-- Accessibility: Expose the final total, not the animated intermediate values. -->
      <span class="sr-only"> : {{ total }}</span>
      <span
        aria-hidden="true"
        class="ml-3 inline-flex min-w-[calc(3ch+1.5rem)] justify-center rounded-lg bg-primary px-3 py-1.5 align-middle text-base sm:ml-4 font-bold tracking-normal text-white tabular-nums"
        >{{ displayedTotal }}</span
      >
    </template>
  </h1>
</template>

<style scoped src="../../assets/css/product-list-title.css"></style>
