import { afterEach, expect, test, vi } from "vitest";
import { fetchFilterCatalog, fetchProducts } from "./product.api";

const product = {
  id: 1,
  title: "Soap",
  price: 2,
  rating: 4,
  thumbnail: "soap.png",
};

afterEach(() => vi.restoreAllMocks());

test.each([
  { id: "2" },
  { title: null },
  { price: -1 },
  { rating: 6 },
  { thumbnail: 42 },
])("rejects a malformed product anywhere in a page: %o", async (invalid) => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      products: [product, { ...product, id: 2, ...invalid }],
      total: 2,
    }),
  );
  await expect(fetchProducts(0)).rejects.toThrow("Invalid catalog");
});

test("requires categories only for filtering and explicitly requests IDs", async () => {
  const request = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () =>
      Response.json({ products: [product], total: 1 }),
    );
  await expect(fetchProducts(0)).resolves.toEqual({
    products: [product],
    total: 1,
  });
  await expect(fetchFilterCatalog()).rejects.toThrow(
    "Invalid product category",
  );
  expect(
    request.mock.calls.map(([url]) =>
      new URL(String(url)).searchParams.get("select"),
    ),
  ).toEqual([
    "id,title,price,rating,thumbnail",
    "id,title,price,rating,thumbnail,category",
  ]);
});

test("reports the HTTP status", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 503 }),
  );
  await expect(fetchProducts(0)).rejects.toThrow("HTTP 503");
});

test.each([
  { products: {}, total: 0 },
  { products: [], total: -1 },
  { products: [], total: 1.5 },
  { products: [], total: "0" },
])("rejects invalid catalog envelopes: %o", async (body) => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
  await expect(fetchProducts(0)).rejects.toThrow("Invalid catalog");
});

test("requests a page at the supplied offset", async () => {
  const request = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({ products: [product], total: 57 }));
  await fetchProducts(56);
  const params = new URL(String(request.mock.calls[0]?.[0])).searchParams;
  expect(params.get("skip")).toBe("56");
  expect(params.get("limit")).toBe("28");
});

test("requests all filter products and preserves their categories", async () => {
  const products = [
    { ...product, category: "beauty" },
    { ...product, id: 2, category: "home" },
  ];
  const request = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({ products, total: 2 }));
  await expect(fetchFilterCatalog()).resolves.toEqual(products);
  expect(
    new URL(String(request.mock.calls[0]?.[0])).searchParams.get("limit"),
  ).toBe("0");
});
