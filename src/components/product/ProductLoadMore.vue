<script setup lang="ts">
/** @file Anticipate the next page while keeping manual loading and retry available. */
const PREFETCH_DISTANCE_PX = 400;

const props = defineProps<{
  loading: boolean;
  busy: boolean;
  error: boolean;
  offline: boolean;
}>();
const emit = defineEmits<{ load: [] }>();
const control = ref<HTMLElement>();
watchEffect(
  (onCleanup) => {
    if (
      typeof IntersectionObserver !== "function" ||
      !control.value ||
      props.busy ||
      props.error ||
      props.offline
    )
      return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        emit("load");
      },
      { rootMargin: `0px 0px ${PREFETCH_DISTANCE_PX}px` },
    );
    observer.observe(control.value);
    onCleanup(() => observer.disconnect());
  },
  { flush: "post" },
);
</script>

<template>
  <div ref="control" class="text-center">
    <!-- Accessibility: Announce loading, offline and error states without moving focus. -->
    <p role="status" class="mb-2 text-sm">
      <template v-if="offline"
        >Les produits suivants sont indisponibles hors ligne.</template
      >
      <template v-else-if="error"
        >Impossible de charger les produits suivants.</template
      >
      <template v-else-if="loading">Chargement des produits suivants…</template>
    </p>
    <!-- Accessibility: Keep the manual load control focusable when temporarily unavailable. -->
    <button
      type="button"
      class="px-4 py-2"
      :aria-disabled="busy || offline"
      @click="!busy && !offline && emit('load')"
    >
      <AppIcon :name="error ? 'retry' : 'down'" />
      {{ error ? "Réessayer" : "Charger plus" }}
    </button>
  </div>
</template>
