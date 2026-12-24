import { createPinia } from "pinia";
import { expect, test } from "vitest";
import { useCartStore } from "./cart";

const product = { id: 1, title: "Lampe", price: 10 };
const add = { type: "add", product } as const;
const line = { ...product, quantity: 1 };

test("shows an optimistic addition before persistence", () => {
  const cart = useCartStore(createPinia());
  cart.enqueue(add);
  expect(cart.items).toEqual([line]);
  expect(cart.confirmed).toEqual([]);
});

test("commits an addition without counting it twice", () => {
  const cart = useCartStore(createPinia());
  const id = cart.enqueue(add);
  cart.confirm(id, cart.candidate(id));
  expect(cart.confirmed).toEqual([line]);
  expect(cart.pending).toEqual([]);
  expect(cart.count).toBe(1);
});

test("restores a removed line when its mutation fails", () => {
  const cart = useCartStore(createPinia());
  cart.setConfirmed([line]);
  const id = cart.enqueue({ type: "remove", id: line.id });
  expect(cart.items).toEqual([]);
  cart.reject(id);
  expect(cart.items).toEqual([line]);
  expect(cart.error).not.toBe("");
});

test("rejects only the first addition and can still confirm the second", () => {
  const cart = useCartStore(createPinia());
  cart.setConfirmed([line]);
  const first = cart.enqueue(add);
  const second = cart.enqueue(add);
  expect(cart.count).toBe(3);
  cart.reject(first);
  expect(cart.count).toBe(2);
  expect(cart.confirmed).toEqual([line]);
  cart.confirm(second, cart.candidate(second));
  expect(cart.confirmed).toEqual([{ ...line, quantity: 2 }]);
  expect(cart.count).toBe(2);
});

test("builds each candidate from confirmed lines, excluding other pending actions", () => {
  const cart = useCartStore(createPinia());
  const first = cart.enqueue(add);
  const second = cart.enqueue(add);
  cart.enqueue(add);
  expect(cart.candidate(first)).toEqual([line]);
  cart.confirm(first, [line]);
  expect(cart.candidate(second)).toEqual([{ ...line, quantity: 2 }]);
  expect(cart.count).toBe(3);
});

test("reapplies pending changes over a snapshot from another tab", () => {
  const cart = useCartStore(createPinia());
  const id = cart.enqueue(add);
  cart.setConfirmed([{ ...line, quantity: 4 }]);
  expect(cart.count).toBe(5);
  cart.reject(id);
  expect(cart.count).toBe(4);
});
