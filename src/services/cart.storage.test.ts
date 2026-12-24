import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { readCart, subscribeCart, writeCart } from "./cart.storage";

const item = { id: 1, title: "Lampe", price: 10, quantity: 2 };
const key = "forma-cart-v1";

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

test("restores a versioned snapshot and persists an empty cart", () => {
  expect(readCart()).toEqual([]);
  writeCart([item]);
  expect(localStorage.getItem(key)).toBe(JSON.stringify([item]));
  expect(readCart()).toEqual([item]);
  writeCart([]);
  expect(readCart()).toEqual([]);
});

test.each([
  "{",
  "null",
  "{}",
  JSON.stringify([{ ...item, quantity: 0 }]),
  JSON.stringify([item, { ...item, quantity: 3 }]),
])("rejects invalid saved data: %s", (value) => {
  localStorage.setItem(key, value);
  expect(readCart).toThrow();
});

test("propagates storage write failures for rollback", () => {
  const failure = new Error("Quota exceeded");
  vi.spyOn(localStorage, "setItem").mockImplementation(() => {
    throw failure;
  });
  expect(() => writeCart([item])).toThrow(failure);
});

test("reports corrupt snapshots, recovers on replacement and stops after unsubscribe", () => {
  const tab = Object.assign(new EventTarget(), { localStorage });
  vi.stubGlobal("window", tab);
  const changed = vi.fn();
  const failed = vi.fn();
  const unsubscribe = subscribeCart(changed, failed);
  const notify = (key: string | null) =>
    tab.dispatchEvent(
      Object.assign(new Event("storage"), { key, storageArea: localStorage }),
    );
  localStorage.setItem(key, "{");
  notify("unrelated");
  expect(failed).not.toHaveBeenCalled();
  notify(key);
  expect(failed).toHaveBeenCalledTimes(1);
  expect(changed).not.toHaveBeenCalled();
  writeCart([item]);
  notify(key);
  expect(changed).toHaveBeenCalledWith([item]);
  unsubscribe();
  notify(key);
  expect(changed).toHaveBeenCalledTimes(1);
});
