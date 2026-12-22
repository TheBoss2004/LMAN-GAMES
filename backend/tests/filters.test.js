import assert from "node:assert/strict";
import { test, mock } from "node:test";

const games = [
  { game_id: 1, title: "Alpha", genres: ["Action"], platforms: ["PC", "PS5"] },
  { game_id: 2, title: "Beta", genres: ["Adventure"], platforms: ["PC"] },
  { game_id: 3, title: "Gamma", genres: null, platforms: null }
];
const products = [
  { product_id: 1, game_id: 1, platform: "PC", purchase_price: "120", rental_price_14: "40" },
  { product_id: 2, game_id: 1, platform: "PS5", purchase_price: "100", rental_price_14: "50" },
  { product_id: 3, game_id: 2, platform: "PC", purchase_price: "80", rental_price_14: null },
  { product_id: 4, game_id: 3, platform: "PC", purchase_price: null, rental_price_14: null }
];

mock.module("../repositories/gamesRepository.js", {
  namedExports: { getAllGames: async () => structuredClone(games) }
});
mock.module("../repositories/products.repository.js", {
  namedExports: { getAllProducts: async () => structuredClone(products) }
});
const controller = await import("../controllers/filters.controller.js");

function response() {
  return {
    statusCode: 0, body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

test("combined filtering selects matching platform, genre and rental price", async () => {
  const res = response();
  await controller.filterGames({ query: {
    mode: "rent", rentalDays: "14", genres: "Action", platforms: "PC",
    minPrice: "30", maxPrice: "45", sort: "price-asc", search: "ALP"
  } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.length, 1);
  assert.equal(res.body[0].display_price, 40);
  assert.deepEqual(res.body[0].products.map(p => p.product_id), [1]);
});

test("buy sorting uses lowest matching price and excludes missing prices", async () => {
  const res = response();
  await controller.filterGames({ query: { sort: "price-asc" } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.map(g => g.display_price), [80, 100]);
});

test("combined filter accepts repeated genre and comma-separated platform parameters", async () => {
  const res = response();
  await controller.filterGames({ query: { genres: ["Action", "Adventure"], platforms: "PC,PS5" } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.map(g => g.game_id), [1, 2]);
});

test("invalid query values return 400", async () => {
  for (const query of [
    { mode: "other" }, { sort: "other" }, { rentalDays: "5" },
    { minPrice: "-1" }, { minPrice: "20", maxPrice: "10" },
    { maxPrice: "abc" }, { search: ["a", "b"] }
  ]) {
    const res = response();
    await controller.filterGames({ query }, res);
    assert.equal(res.statusCode, 400, JSON.stringify(query));
  }
});

test("existing endpoints reject invalid price, rental period and sort", async () => {
  for (const [handler, params, query] of [
    [controller.filterProductsByPrice, { minPrice: "500", maxPrice: "100" }, {}],
    [controller.filterProductsByRentalPrice, { minPrice: "0", maxPrice: "100" }, { rentalDays: "10" }],
    [controller.sortGamesByName, { order: "wrong" }, {}]
  ]) {
    const res = response();
    await handler({ params, query }, res);
    assert.equal(res.statusCode, 400);
  }
});
