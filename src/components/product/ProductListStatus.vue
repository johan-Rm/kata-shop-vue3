<script setup lang="ts">
defineProps<{
  isLoading: boolean;
  isError: boolean;
}>();
const emit = defineEmits<{ retry: [] }>();
</script>
<template>
  <!-- Accessibility: Announce loading politely and errors immediately without moving focus. -->
  <div v-if="isError" role="alert">
    Impossible de charger les produits.
    <button class="px-2 py-1 underline" @click="emit('retry')">
      <AppIcon name="retry" />
      Réessayer
    </button>
  </div>
  <p v-else-if="isLoading" role="status">Chargement des produits…</p>
  <p v-else>Aucun produit disponible.</p>
</template>
