/** @file Cache fingerprinted same-origin scripts and styles on controlled visits. */
/* global self, caches, fetch, URL */

const CACHE_PREFIX = "forma-static-";
const CACHE_NAME = `${CACHE_PREFIX}v1`;

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
});

/**
 * @param {Request} request Immutable asset requested by a controlled page.
 * @returns {Promise<Response>} Cached asset or network response, even if caching fails.
 */
const serveAsset = async (request) => {
  const cache = await caches.open(CACHE_NAME).catch(() => undefined);
  const cached = await cache?.match(request).catch(() => undefined);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok && !response.redirected) {
    await cache?.put(request, response.clone()).catch(() => undefined);
  }
  return response;
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (
    request.method === "GET" &&
    url.origin === self.location.origin &&
    /^\/assets\/[^/]+-[\w-]{8}\.(?:js|css)$/.test(url.pathname)
  ) {
    event.respondWith(serveAsset(request));
  }
});
