<script setup lang="ts">
/** @file Render the SSR product list, then virtualize responsive rows in the browser. */
import {
  defaultRangeExtractor,
  useWindowVirtualizer,
} from "@tanstack/vue-virtual";
import type { Product } from "../../types/product";

const ESTIMATED_ROW_HEIGHT_PX = 350;
const ROW_GAP_PX = 36; // Match gap-y-9 in the initial grid.
const OVERSCAN_ROWS = 2;
const ANIMATED_CARD_COUNT = 8;
const CARD_DELAY_MS = 24;

const props = defineProps<{
  products: Product[];
  busy: boolean;
  search?: string;
  animate?: boolean;
  offline: boolean;
}>();
defineEmits<{ add: [product: Product] }>();

const grid = ref<HTMLElement>();
const ready = ref(false);
const columns = ref(1);
const scrollMargin = ref(0);
const focusedIndex = ref<number>();
const estimatedHeight = ref(ESTIMATED_ROW_HEIGHT_PX);
const rowCount = computed(() =>
  Math.ceil(props.products.length / columns.value),
);

const virtualizer = useWindowVirtualizer<HTMLElement>(
  computed(() => ({
    enabled: ready.value,
    count: rowCount.value,
    estimateSize: () => estimatedHeight.value,
    scrollMargin: scrollMargin.value,
    gap: ROW_GAP_PX,
    overscan: OVERSCAN_ROWS,
    rangeExtractor: (range) => {
      const indexes = defaultRangeExtractor(range);
      // Accessibility: Keep the focused row mounted even when it scrolls out of the virtual window.
      if (focusedIndex.value === undefined) return indexes;

      const row = Math.floor(focusedIndex.value / columns.value);
      for (const index of [row - 1, row, row + 1]) {
        if (index >= 0 && index < rowCount.value && !indexes.includes(index))
          indexes.push(index);
      }
      return indexes.sort((a, b) => a - b);
    },
  })),
);

/** Align virtual rows with the grid's document offset and measured card height. */
const measureGrid = () => {
  if (!grid.value) return;
  // Keep these queries aligned with Tailwind sm:grid-cols-3 and lg:grid-cols-4.
  const newColumns = matchMedia("(min-width: 64rem)").matches
    ? 4
    : matchMedia("(min-width: 40rem)").matches
      ? 3
      : 1;
  const firstCard = grid.value.querySelector("li");
  if (firstCard)
    estimatedHeight.value = firstCard.getBoundingClientRect().height;
  scrollMargin.value = grid.value.getBoundingClientRect().top + window.scrollY;
  if (columns.value !== newColumns) {
    columns.value = newColumns;
    virtualizer.value.measure();
  }
};

let observer: ResizeObserver | undefined;
onMounted(() => {
  measureGrid();
  // Pin the SSR card before replacing its DOM, even if it is outside the viewport.
  const active = document.activeElement;
  const index = grid.value?.contains(active)
    ? active?.closest<HTMLElement>("[data-product-index]")?.dataset.productIndex
    : undefined;
  if (index !== undefined) focusedIndex.value = Number(index);
  ready.value = true;
  if (index !== undefined) {
    const stop = watchPostEffect(() => {
      if (!rows.value.length) return;
      stop();
      if (document.activeElement === document.body)
        grid.value
          ?.querySelector<HTMLButtonElement>(
            `[data-product-index="${index}"] button`,
          )
          ?.focus();
    });
  }
  observer = new ResizeObserver(measureGrid);
  if (grid.value) observer.observe(grid.value);
  observer.observe(document.documentElement);
  window.addEventListener("resize", measureGrid);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  window.removeEventListener("resize", measureGrid);
});

const rows = computed(() =>
  ready.value
    ? virtualizer.value.getVirtualItems().map((row) => ({
        ...row,
        products: props.products.slice(
          row.index * columns.value,
          (row.index + 1) * columns.value,
        ),
      }))
    : [],
);

/** Only animated cards need a staggered delay. */
const entryAnimation = (index: number) =>
  props.animate && index < ANIMATED_CARD_COUNT
    ? {
        class: "result-enter",
        style: { animationDelay: `${index * CARD_DELAY_MS}ms` },
      }
    : {};

const measureRow = (element: unknown) => {
  if (element instanceof HTMLElement) virtualizer.value.measureElement(element);
};

/** Pin the active card by index so its row can change at a breakpoint. */
const trackFocus = (event: FocusEvent) => {
  const target = event.target as HTMLElement;
  const card = target.closest<HTMLElement>("[data-product-index]");
  focusedIndex.value = card ? Number(card.dataset.productIndex) : undefined;
};

const clearFocus = (event: FocusEvent) => {
  if (!grid.value?.contains(event.relatedTarget as Node | null))
    focusedIndex.value = undefined;
};
</script>

<template>
  <!-- Accessibility: Expose the pending state and track keyboard focus across virtual rows. -->
  <div
    ref="grid"
    :aria-busy="busy"
    @focusin="trackFocus"
    @focusout="clearFocus"
  >
    <ul
      v-if="!ready"
      class="grid grid-cols-1 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6"
    >
      <li
        v-for="(product, index) in products"
        :key="product.id"
        :data-product-index="index"
      >
        <ProductCard
          :product="product"
          :search="search"
          :index="index"
          :offline="offline"
          @add="$emit('add', $event)"
        />
      </li>
    </ul>
    <!-- Accessibility: Keep one logical list: row wrappers are presentational and cards expose their loaded-list positions. -->
    <ul
      v-else
      role="list"
      class="relative"
      :style="{ height: `${virtualizer.getTotalSize()}px` }"
    >
      <li
        v-for="row in rows"
        :key="row.index"
        :ref="measureRow"
        :data-index="row.index"
        role="presentation"
        class="absolute inset-x-0 top-0"
        :style="{ transform: `translateY(${row.start - scrollMargin}px)` }"
      >
        <ul
          role="presentation"
          class="grid grid-cols-1 gap-x-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6"
        >
          <li
            v-for="(product, column) in row.products"
            :key="product.id"
            role="listitem"
            v-bind="entryAnimation(row.index * columns + column)"
            :aria-posinset="row.index * columns + column + 1"
            :aria-setsize="products.length"
            :data-product-index="row.index * columns + column"
          >
            <ProductCard
              :product="product"
              :search="search"
              :index="row.index * columns + column"
              :offline="offline"
              @add="$emit('add', $event)"
            />
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>

<style scoped src="../../assets/css/product-grid.css"></style>
