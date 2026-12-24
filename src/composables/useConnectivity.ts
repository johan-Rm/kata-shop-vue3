/** @file Share TanStack Query connectivity with the UI without adding native listeners. */
import { onlineManager } from "@tanstack/vue-query";

/**
 * Keep SSR and initial hydration aligned, then follow browser connectivity on mount.
 * @returns A reactive offline flag, not a guarantee of API availability.
 */
export const useConnectivity = () => {
  const offline = ref(false);
  const sync = () => {
    offline.value = !onlineManager.isOnline();
  };
  let unsubscribe: (() => void) | undefined;

  onMounted(() => {
    unsubscribe = onlineManager.subscribe(sync);
    sync();
  });
  onUnmounted(() => unsubscribe?.());

  return offline;
};
