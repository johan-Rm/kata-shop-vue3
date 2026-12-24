<script setup lang="ts">
defineProps<{ count?: number }>();
</script>

<template>
  <p class="sr-only" role="status">
    {{ count === undefined ? "" : `${count} résultat(s)` }}
  </p>
</template>
