/**
 * @file Browser entry point.
 *
 * - Restore the server's query cache so the first client render uses the SSR data.
 * - Wait for the router, then hydrate the page.
 * - In production, register the service worker after the page has loaded.
 */
import { hydrate } from "@tanstack/vue-query";
import { parse } from "devalue";
import { createApp } from "./app";
import "./assets/css/style.css";

const { app, router, queryClient } = createApp();
const state = document.getElementById("query-state")?.textContent;
if (state) hydrate(queryClient, parse(state));
await router.isReady();
app.mount("#app");

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const registerWorker = () => {
    void navigator.serviceWorker
      .register("/service-worker.js")
      .catch((error) => {
        console.warn("Could not register the asset cache", error);
      });
  };

  if (document.readyState === "complete") registerWorker();
  else window.addEventListener("load", registerWorker, { once: true });
}
