<script setup lang="ts">
/** @file Display cart lines and totals and emit quantity and removal requests. */
import { subtotalInCents, totalInCents } from "../../services/cart";
import { currency } from "../../currency";
import type { CartAction, CartItem } from "../../types/cart";

const props = defineProps<{ items: CartItem[]; offline: boolean }>();
const emit = defineEmits<{ update: [action: CartAction] }>();

const total = computed(() => totalInCents(props.items));
const removeButtons = useTemplateRef<HTMLButtonElement[]>("removeButtons");
const emptyMessage = useTemplateRef<HTMLParagraphElement>("emptyMessage");

async function removeItem(id: number, index: number) {
  emit("update", { type: "remove", id });
  await nextTick();
  if (props.items.some((item) => item.id === id)) return;
  const target = props.items[index] ?? props.items[index - 1];
  if (!target) {
    emptyMessage.value?.focus();
    return;
  }
  // A leaving row can still be in the DOM during its transition.
  removeButtons.value
    ?.find((button) => button.dataset.id === String(target.id))
    ?.focus();
}
</script>

<template>
  <TransitionGroup
    tag="ul"
    name="cart-item"
    class="mt-3 divide-y divide-black/10"
  >
    <li v-for="(item, index) in items" :key="item.id" class="space-y-3 py-3">
      <div class="flex items-start gap-3">
        <div class="w-16 shrink-0 rounded-lg bg-white">
          <ProductImage :src="item.thumbnail" compact />
        </div>
        <div class="min-w-0">
          <p class="font-semibold wrap-anywhere">{{ item.title }}</p>
          <p class="text-sm">{{ currency.format(item.price) }} / unité</p>
          <p class="text-sm">
            Sous-total : {{ currency.format(subtotalInCents(item) / 100) }}
          </p>
        </div>
      </div>
      <div class="flex items-center justify-end gap-2">
        <!-- Accessibility: Include the product name in the accessible labels of all three line controls. -->
        <button
          type="button"
          :aria-label="`Diminuer la quantité de ${item.title}`"
          :disabled="offline || item.quantity === 1"
          class="size-8 disabled:opacity-40"
          @click="$emit('update', { type: 'change', id: item.id, delta: -1 })"
        >
          <AppIcon name="minus" />
        </button>
        <span
          aria-live="polite"
          aria-atomic="true"
          class="min-w-6 text-center tabular-nums"
          ><span class="sr-only">Quantité de {{ item.title }} : </span
          >{{ item.quantity }}</span
        >
        <button
          type="button"
          :aria-label="`Augmenter la quantité de ${item.title}`"
          :disabled="offline"
          class="size-8 disabled:opacity-40"
          @click="$emit('update', { type: 'change', id: item.id, delta: 1 })"
        >
          <AppIcon name="plus" />
        </button>
        <button
          type="button"
          ref="removeButtons"
          :data-id="item.id"
          :aria-label="`Retirer ${item.title}`"
          :disabled="offline"
          class="min-h-8 px-2 py-1 text-xs underline disabled:opacity-40"
          @click="removeItem(item.id, index)"
        >
          <AppIcon name="trash" />
          Retirer
        </button>
      </div>
    </li>
  </TransitionGroup>
  <p ref="emptyMessage" tabindex="-1" v-if="!items.length" class="mt-3">
    Votre panier est vide.
  </p>
  <p class="mt-4 border-t border-black/10 pt-4 font-bold">
    Total : {{ currency.format(total / 100) }}
  </p>
</template>

<style scoped src="../../assets/css/shopping-cart.css"></style>
