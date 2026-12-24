/**
 * @file Server entry point.
 *
 * - Create an app instance and resolve the route for the request.
 * - Render the app to HTML.
 * - Serialize the query cache for client hydration. Devalue prevents cached
 *   text from closing the HTML script element that contains it.
 * - Clear the request's query cache, even if rendering or serialization fails.
 */
import { renderToString } from "vue/server-renderer";
import { dehydrate } from "@tanstack/vue-query";
import { stringify } from "devalue";
import { createApp } from "./app";

/**
 * @param url - Requested URL, including its query string.
 * @returns The rendered HTML and the serialized query cache.
 */
export const render = async (url: string) => {
  const { app, router, queryClient } = createApp();
  try {
    await router.push(url);
    await router.isReady();
    const content = await renderToString(app);
    return { content, state: stringify(dehydrate(queryClient)) };
  } finally {
    queryClient.clear();
  }
};
