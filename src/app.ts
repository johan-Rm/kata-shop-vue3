/**
 * @file Shared application factory for the server and browser.
 *
 * - Create the Vue app and use memory history on the server and browser history on the client.
 * - Isolate application state, routing and query cache per SSR request
 *   to prevent cross-request state pollution and user data leakage.
 * - Register Pinia, TanStack Query and Vue Router.
 */
import { createSSRApp } from "vue";
import {
  createMemoryHistory,
  createWebHistory,
  createRouter,
} from "vue-router";
import { createPinia } from "pinia";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import App from "./App.vue";
import ProductListPage from "./pages/ProductListPage.vue";

export const createApp = () => {
  const app = createSSRApp(App);
  const router = createRouter({
    history: import.meta.env.SSR ? createMemoryHistory() : createWebHistory(),
    routes: [{ path: "/", component: ProductListPage }],
  });
  const pinia = createPinia();
  const queryClient = new QueryClient();
  app.use(pinia).use(VueQueryPlugin, { queryClient }).use(router);
  return { app, router, pinia, queryClient };
};
