<script setup lang="ts">
/**
 * @file Coordinate paginated browsing, local filtering and cart actions for the product list.
 */
import { cartUpdateKey } from "../composables/useCart";

const offline = useConnectivity();
// The parent layout provides the update action for the cart shared with its drawer.
const updateCart = inject(cartUpdateKey);
if (!updateCart) throw new Error("Missing cart update provider.");

const {
  active,
  catalog,
  categories,
  results,
  search,
  draft,
  category,
  optionsRequested,
  setSearch,
  setCategory,
  reset,
} = useCatalogFilters();
const {
  data,
  products,
  isError,
  isFetching,
  refetch,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
} = useProducts(computed(() => !active.value));
const visibleProducts = computed(() =>
  active.value ? (results.value ?? []) : products.value,
);
// Remount on filter changes to replay the entry animation even for retained cards.
const resultKey = computed(() =>
  JSON.stringify([search.value, category.value]),
);
const animate = ref(false);
watch(resultKey, () => {
  animate.value = active.value;
});
</script>

<template>
  <section data-section="catalogue" aria-labelledby="product-list-title">
    <header
      data-section="title"
      class="flex flex-wrap items-center justify-between gap-5 pb-5 pt-8 sm:pb-6 sm:pt-12"
    >
      <ProductListTitle
        id="product-list-title"
        :total="active ? results?.length : data?.pages[0]?.total"
      />
    </header>

    <div data-section="filters" class="mb-8">
      <ProductFilters
        :search="draft"
        :category="category"
        :categories="categories"
        :categories-loading="!active && catalog.isLoading.value"
        :categories-error="!active && catalog.isLoadingError.value"
        @retry-categories="catalog.refetch()"
        :active="active"
        @search="setSearch"
        @category="setCategory"
        @reset="reset"
        @categories-requested="optionsRequested = true"
      />
    </div>

    <div data-section="results">
      <ProductResultAnnouncement
        :count="active ? results?.length : undefined"
      />
      <ProductGrid
        v-if="visibleProducts.length"
        :key="resultKey"
        :search="search"
        :animate="animate"
        :products="visibleProducts"
        :busy="active ? catalog.isFetching.value : isFetching"
        :offline="offline"
        @add="updateCart({ type: 'add', product: $event })"
      />
      <ProductListStatus
        v-else
        :is-loading="active ? catalog.isPending.value : !data"
        :is-error="active ? catalog.isError.value : isError"
        @retry="active ? catalog.refetch() : refetch()"
      />
    </div>

    <div v-if="!active && hasNextPage" data-section="pagination" class="mt-8">
      <ProductLoadMore
        :loading="isFetchingNextPage"
        :busy="isFetching"
        :error="isFetchNextPageError"
        :offline="offline"
        @load="fetchNextPage({ cancelRefetch: false })"
      />
    </div>

    <footer
      data-section="credits"
      class="mt-12 border-t border-black/10 pt-5 text-sm text-[#514a66]"
    >
      <ProductListCredit />
    </footer>
  </section>
</template>
