/**
 * @file Request and validate DummyJSON product pages and the filter catalog.
 */
import type { Product } from "../types/product";

const PRODUCTS_API_URL = "https://dummyjson.com/products";
const PRODUCT_PAGE_SIZE = 28;
const REQUEST_TIMEOUT_MS = 5_000;
const PRODUCT_FIELDS = "id,title,price,rating,thumbnail";
const FILTER_CATALOG_FIELDS = `${PRODUCT_FIELDS},category`;

/**
 * @param value - Untrusted entry from the API.
 * @returns Whether the entry satisfies the product contract.
 */
const isProduct = (value: unknown): value is Product =>
  typeof value === "object" &&
  value !== null &&
  "id" in value &&
  typeof value.id === "number" &&
  Number.isSafeInteger(value.id) &&
  value.id > 0 &&
  "title" in value &&
  typeof value.title === "string" &&
  value.title.trim() !== "" &&
  "price" in value &&
  typeof value.price === "number" &&
  Number.isFinite(value.price) &&
  value.price >= 0 &&
  "rating" in value &&
  typeof value.rating === "number" &&
  value.rating >= 0 &&
  value.rating <= 5 &&
  "thumbnail" in value &&
  typeof value.thumbnail === "string";

/**
 * @param params - Pagination and field selection.
 * @param signal - Optional caller cancellation signal.
 * @returns A validated page and the total number of matching products.
 */
const fetchCatalog = async (
  params: URLSearchParams,
  signal?: AbortSignal,
): Promise<{ products: Product[]; total: number }> => {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const response = await fetch(`${PRODUCTS_API_URL}?${params}`, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok)
    throw new Error(`Product request failed (HTTP ${response.status})`);
  const data = await response.json();
  if (
    !Array.isArray(data?.products) ||
    !Number.isSafeInteger(data.total) ||
    data.total < 0 ||
    !data.products.every(isProduct)
  )
    throw new Error("Invalid catalog");
  return data;
};

/**
 * @param skip - Number of products preceding this page.
 * @param signal - Optional caller cancellation signal.
 * @returns One page of products and the catalog total.
 */
export const fetchProducts = (skip: number, signal?: AbortSignal) =>
  fetchCatalog(
    new URLSearchParams({
      limit: String(PRODUCT_PAGE_SIZE),
      skip: String(skip),
      select: PRODUCT_FIELDS,
    }),
    signal,
  );

/**
 * @param signal - Optional caller cancellation signal.
 * @returns All products with a non-empty category for local filtering.
 */
export const fetchFilterCatalog = async (signal?: AbortSignal) => {
  const { products } = await fetchCatalog(
    new URLSearchParams({ limit: "0", select: FILTER_CATALOG_FIELDS }),
    signal,
  );
  if (
    !products.every(
      (product): product is Product & { category: string } =>
        "category" in product &&
        typeof product.category === "string" &&
        product.category.trim() !== "",
    )
  )
    throw new Error("Invalid product category");
  return products;
};
