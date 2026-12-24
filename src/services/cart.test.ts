import { expect, test } from "vitest";
import { applyCartAction, subtotalInCents, totalInCents } from "./cart";

const product = Object.freeze({
  id: 1,
  title: "Lampe",
  price: 10,
  thumbnail: "lamp.png",
});
const line = Object.freeze({ ...product, quantity: 2 });
const other = Object.freeze({ ...line, id: 2 });

test("adds a new product with one unit without changing the original list", () => {
  const items = [other];
  expect(applyCartAction(items, { type: "add", product })).toEqual([
    other,
    { ...product, quantity: 1 },
  ]);
  expect(items).toEqual([other]);
});

test("adds another unit without duplicating an existing line", () => {
  expect(applyCartAction([line, other], { type: "add", product })).toEqual([
    { ...line, quantity: 3 },
    other,
  ]);
});

test.each([
  [2, 1, 3],
  [2, -1, 1],
  [1, -1, 1],
] as const)("changes quantity %i by %i to %i", (quantity, delta, expected) => {
  const item = Object.freeze({ ...line, quantity });
  expect(
    applyCartAction([item, other], { type: "change", id: 1, delta }),
  ).toEqual([{ ...item, quantity: expected }, other]);
});

test("removes only the requested line without mutating the list", () => {
  const items = [line, other];
  expect(applyCartAction(items, { type: "remove", id: 1 })).toEqual([other]);
  expect(items).toEqual([line, other]);
});

test("rounds the unit price before multiplying", () => {
  expect(subtotalInCents({ ...line, price: 1.234, quantity: 3 })).toBe(369);
});
test("sums fractional prices in cents", () => {
  expect(
    totalInCents([
      { ...line, price: 0.1, quantity: 3 },
      { ...other, price: 0.29 },
    ]),
  ).toBe(88);
});
test("an empty cart costs zero cents", () => expect(totalInCents([])).toBe(0));
