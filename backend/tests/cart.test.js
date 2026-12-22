import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test, mock } from "node:test";

let calls = [];
let responder = () => ({ rows: [], rowCount: 0 });
mock.module("../db.js", { defaultExport: {
  query: async (sql, values) => {
    calls.push({ sql: sql.replace(/\s+/g, " ").trim(), values });
    return responder(sql, values);
  }
} });

const carts = await import("../controllers/carts.controller.js");

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    send() { return this; }
  };
}

function reset(fn) {
  calls = [];
  responder = fn;
}

test("customer with no cart receives an empty cart", async () => {
  reset(sql => sql.includes("FROM customers")
    ? { rows: [{ customer_id: 1 }], rowCount: 1 }
    : { rows: [], rowCount: 0 });
  const res = response();
  await carts.getCart({ params: { customerId: "1" } }, res);
  assert.deepEqual(res.body, { cart_id: null, customer_id: 1, items: [], total_price: 0 });
  assert.equal(calls.length, 2);
});

test("cart total uses purchase quantity and selected rental price", async () => {
  reset(sql => {
    if (sql.includes("FROM customers")) return { rows: [{ customer_id: 1 }], rowCount: 1 };
    if (sql.includes("FROM carts")) return { rows: [{ cart_id: 9, customer_id: 1 }], rowCount: 1 };
    return { rows: [
      { item_type: "Purchase", quantity: 2, purchase_price: "10.50" },
      { item_type: "Rental", quantity: 1, purchase_price: "99", rental_price: "15.00" }
    ], rowCount: 2 };
  });
  const res = response();
  await carts.getCart({ params: { customerId: "1" } }, res);
  assert.equal(res.body.total_price, 36);
  assert.equal(res.body.items[0].line_total, 21);
  assert.equal(res.body.items[1].line_total, 15);
});

test("21-day rental is rejected without querying the database", async () => {
  reset(() => { throw Error("Unexpected query"); });
  const res = response();
  await carts.addCartItem({ params: { customerId: "1" }, body: {
    product_id: 2, item_type: "Rental", quantity: 1, duration_days: 21
  } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(calls.length, 0);
});

test("cart item deletion is scoped to the cart retrieved by customer ID", async () => {
  reset(sql => sql.includes("FROM carts")
    ? { rows: [{ cart_id: 9 }], rowCount: 1 }
    : { rows: [], rowCount: 0 });
  const res = response();
  await carts.removeCartItem({ params: { customerId: "1", itemId: "7" } }, res);
  assert.equal(res.statusCode, 404);
  assert.match(calls[1].sql, /WHERE cart_id = \$1 AND cart_item_id = \$2/);
  assert.deepEqual(calls[1].values, [9, 7]);
});

test("all four cart routes have implemented controllers", () => {
  const source = readFileSync(new URL("../routes/carts.router.js", import.meta.url), "utf8");
  const matches = [...source.matchAll(/cartsRouter\.(get|post|put|delete)\("[^"]+", cartsController\.(\w+)\);/g)];
  assert.equal(matches.length, 4);
  for (const match of matches) assert.equal(typeof carts[match[2]], "function");
});
