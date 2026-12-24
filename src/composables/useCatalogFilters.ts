/** @file Synchronize catalog filters with the URL and filter the full catalog locally. */
import { CATALOG_STALE_TIME_MS } from "../catalog.config";
import { useQuery } from "@tanstack/vue-query";
import { useRoute, useRouter } from "vue-router";
import { fetchFilterCatalog } from "../services/product.api";

const SEARCH_DEBOUNCE_MS = 300;

/**
 * Prefetch active filters on the server and load category options on demand.
 * @returns URL-backed filters, draft search, catalog query, results and navigation actions.
 */
export const useCatalogFilters = () => {
  const route = useRoute();
  const router = useRouter();
  const read = (key: string) => {
    const value = route.query[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const search = computed(() => read("q"));
  const category = computed(() => read("category"));
  const active = computed(() => Boolean(search.value || category.value));
  const optionsRequested = ref(false);
  const catalog = useQuery({
    queryKey: ["products", "filter-catalog"],
    queryFn: ({ signal }) => fetchFilterCatalog(signal),
    enabled: computed(() => active.value || optionsRequested.value),
    staleTime: CATALOG_STALE_TIME_MS,
    retry: false,
  });
  onServerPrefetch(async () => {
    if (active.value) await catalog.suspense();
  });
  const categories = computed(() =>
    [...new Set(catalog.data.value?.map((product) => product.category))].sort(),
  );
  const results = computed(() => {
    const term = search.value.toLowerCase();
    return catalog.data.value?.filter(
      (product) =>
        product.title.toLowerCase().includes(term) &&
        (!category.value || product.category === category.value),
    );
  });

  const draft = ref(search.value);
  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(
    () => route.fullPath,
    () => {
      clearTimeout(timer);
      draft.value = search.value;
    },
  );
  onBeforeUnmount(() => clearTimeout(timer));

  const update = (values: Record<string, string>, replace = false) => {
    clearTimeout(timer);
    const query = { ...route.query };
    for (const [key, value] of Object.entries(values)) {
      if (value) query[key] = value;
      else delete query[key];
    }
    void (replace ? router.replace({ query }) : router.push({ query }));
  };
  const setSearch = (value: string) => {
    draft.value = value;
    clearTimeout(timer);
    if (!value.trim()) update({ q: "" }, true);
    else
      timer = setTimeout(
        () => update({ q: value.trim() }, true),
        SEARCH_DEBOUNCE_MS,
      );
  };
  const setCategory = (value: string) =>
    update({ q: draft.value.trim(), category: value });
  const reset = () => {
    draft.value = "";
    update({ q: "", category: "" });
  };
  return {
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
  };
};
