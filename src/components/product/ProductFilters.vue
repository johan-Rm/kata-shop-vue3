<script setup lang="ts">
/** @file Display filter controls and report category availability. */
const searchInput = useTemplateRef<HTMLInputElement>("searchInput");
const categoryInput = useTemplateRef<HTMLSelectElement>("categoryInput");
const props = defineProps<{
  search: string;
  category: string;
  categories: string[];
  active: boolean;
  categoriesLoading: boolean;
  categoriesError: boolean;
}>();
const emit = defineEmits<{
  search: [value: string];
  category: [value: string];
  categoriesRequested: [];
  retryCategories: [];
  reset: [];
}>();
function resetFilters() {
  searchInput.value?.focus();
  emit("reset");
}
function retryCategories() {
  categoryInput.value?.focus();
  emit("retryCategories");
}
const selectedCategory = computed({
  get: () => props.category,
  set: (value) => emit("category", value),
});
</script>

<template>
  <!-- Accessibility: Expose the search and filters as one named group. -->
  <div
    class="grid gap-2 rounded-xl bg-primary p-2 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,16rem)_auto]"
    role="group"
    aria-label="Recherche et filtres"
  >
    <!-- Accessibility: Give both controls programmatic names without adding visible labels. -->
    <label class="relative block min-w-0">
      <span class="sr-only">Rechercher un produit</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        class="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-primary"
      >
        <circle cx="10.5" cy="10.5" r="6" />
        <path d="m15 15 4 4" stroke-linecap="round" />
      </svg>
      <!-- Accessibility: Use an inset underline as the keyboard focus indicator instead of an outer outline. -->
      <input
        ref="searchInput"
        :value="search"
        type="search"
        placeholder="Rechercher un produit…"
        class="min-h-11 w-full rounded-md bg-white py-2 pr-3 pl-10 placeholder:text-stone-600 focus-visible:shadow-[inset_0_-3px_var(--color-secondary)] focus-visible:outline-hidden"
        @input="$emit('search', ($event.target as HTMLInputElement).value)"
      />
    </label>
    <label class="relative block min-w-0">
      <span class="sr-only">Catégorie</span>
      <select
        ref="categoryInput"
        v-model="selectedCategory"
        class="min-h-11 w-full cursor-pointer appearance-none rounded-md border border-stone-200 bg-white py-2 pr-9 pl-3 focus-visible:outline-white"
        @focus="$emit('categoriesRequested')"
      >
        <option value="">Toutes les catégories</option>
        <option
          v-if="category && !categories.includes(category)"
          :value="category"
        >
          {{ category.replaceAll("-", " ") }}
        </option>
        <option v-for="option in categories" :key="option" :value="option">
          {{ option.replaceAll("-", " ") }}
        </option>
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-primary"
      >
        <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </label>
    <button
      v-if="active || search"
      type="button"
      class="min-h-11 justify-self-start px-3 text-sm font-medium underline underline-offset-4 focus-visible:outline-white"
      @click="resetFilters"
    >
      Réinitialiser
    </button>
    <p
      v-if="categoriesLoading"
      class="col-span-full px-3 text-sm text-white"
      role="status"
    >
      Chargement des catégories…
    </p>
    <p
      v-else-if="categoriesError"
      class="col-span-full px-3 text-sm text-white"
      role="alert"
    >
      Catégories indisponibles.
      <button type="button" class="underline" @click="retryCategories">
        Réessayer
      </button>
    </p>
  </div>
</template>
