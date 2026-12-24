/**
 * @file Manage server prefetch and infinite pagination for the unfiltered product list.
 */
import { useInfiniteQuery } from "@tanstack/vue-query";
import { fetchProducts } from "../services/product.api";
import { CATALOG_STALE_TIME_MS } from "../catalog.config";

/**
 * @param enabled - Reactive flag for automatic loading and SSR prefetch (defaults to true).
 * @returns Infinite query state and actions, plus loaded products deduplicated by ID.
 */
export const useProducts = (enabled = computed(() => true)) => {
  const query = useInfiniteQuery({
    queryKey: ["products", "infinite"] as const,
    // Reuse the server result on mount without an immediate refetch.
    staleTime: CATALOG_STALE_TIME_MS,
    // Keep all pages so scrolling back preserves list positions. The MVP catalog has 194 products.
    initialPageParam: 0,
    getNextPageParam: ({ products, total }, _pages, skip) => {
      const next = skip + products.length;
      return products.length && next < total ? next : undefined;
    },
    queryFn: async ({ pageParam, signal }) => {
      const startedAt = performance.now();
      try {
        return await fetchProducts(pageParam, signal);
      } catch (error) {
        if (import.meta.env.SSR) {
          console.error("[catalogue SSR] Échec du chargement des produits", {
            timestamp: new Date().toISOString(),
            durationMs: Math.round(performance.now() - startedAt),
            error,
          });
        }
        throw error;
      }
    },
    enabled,
    retry: false,
  });
  onServerPrefetch(async () => {
    if (enabled.value) await query.suspense();
  });
  const products = computed(() => {
    const entries =
      query.data.value?.pages.flatMap((page) => page.products) ?? [];
    return [
      ...new Map(entries.map((product) => [product.id, product])).values(),
    ];
  });
  return { ...query, products };
};
