<script lang="ts">
/** @file Present a product, highlight search matches and emit cart additions. */
const colors = ["bg-[#eeeafa]", "bg-[#f9eae3]", "bg-[#edf1e9]", "bg-[#f8e9ee]"];
</script>

<script setup lang="ts">
import { currency } from "../../currency";
import type { Product } from "../../types/product";
const props = defineProps<{
  product: Product;
  index: number;
  offline: boolean;
  search?: string;
}>();
const titleParts = computed(() => {
  const query = props.search;
  if (!query) return [props.product.title];
  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return props.product.title.split(new RegExp(`(${literal})`, "gi"));
});
defineEmits<{ add: [product: Product] }>();
</script>
<template>
  <div
    :class="colors[(index + Math.floor(index / 4)) % 4]"
    class="product-frame relative overflow-hidden rounded-2xl"
  >
    <ProductImage :src="product.thumbnail" :index="index" />
    <!-- Accessibility: Read the rating as a score out of five rather than relying on the star icon. -->
    <span
      class="absolute top-3 right-3 rounded-full bg-white px-2 py-1 text-xs font-semibold tabular-nums"
      ><span aria-hidden="true" class="text-amber-500">★ </span
      ><span class="sr-only">Note : </span>{{ product.rating
      }}<span class="sr-only"> sur 5</span></span
    >
  </div>
  <h2 class="mt-3 font-semibold leading-snug">
    <template v-for="(part, partIndex) in titleParts" :key="partIndex"
      ><mark v-if="partIndex % 2" class="bg-amber-100 text-inherit">{{
        part
      }}</mark
      ><template v-else>{{ part }}</template></template
    >
  </h2>
  <p class="mt-1 text-sm text-[#514a66]">
    {{ currency.format(product.price) }}
  </p>
  <!-- Accessibility: Keep the visible label first, then identify the product. -->
  <button
    type="button"
    :disabled="offline"
    :aria-label="`Ajouter au panier : ${product.title}`"
    class="mt-3 px-3 py-2 text-sm font-semibold disabled:opacity-40"
    @click="$emit('add', product)"
  >
    <AppIcon name="plus" />
    Ajouter au panier
  </button>
</template>

<style scoped src="../../assets/css/product-card.css"></style>
