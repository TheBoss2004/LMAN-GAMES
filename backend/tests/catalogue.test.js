import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test, mock } from "node:test";

let calls = [];
let responder = () => ({ rows: [], rowCount: 0 });
const query = async (sql, values) => {
  sql = sql.replace(/\s+/g, " ").trim();
  calls.push({ sql, values });
  return responder(sql, values);
};
mock.module("../db.js", { defaultExport: {
  query
} });
const games = await import("../controllers/games.controller.js");
const products = await import("../controllers/products.controller.js");

function response() {
  return {
    statusCode: 0, body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    send() { return this; }
  };
}

function reset(fn) { calls = []; responder = fn; }
const gameBody = { title: "Test", description: "Test description", release_date: "2025-09-04", age_rating_id: 2 };
const productBody = { game_id: 72, platform_id: 49, sku: "TEST-72-49", edition: "Standard", price: 149 };

test("games creation matches schema and uses generated ID", async () => {
  reset(() => ({ rows: [{ game_id: 135244 }], rowCount: 1 }));
  const res = response();
  await games.createGame({ body: gameBody }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.game_id, 135244);
  assert.match(calls[0].sql, /^INSERT INTO games \(title, description, release_date, age_rating_id\)/);
  assert.deepEqual(calls[0].values, ["Test", "Test description", "2025-09-04", 2]);
});

test("invalid game data and IDs are rejected before SQL", async () => {
  reset(() => { throw Error("Unexpected query"); });
  for (const body of [{ title: " " }, { ...gameBody, release_date: "2025-02-30" }]) {
    const res = response();
    await games.createGame({ body }, res);
    assert.equal(res.statusCode, 400);
  }
  const res = response();
  await games.getGameById({ params: { id: "abc" } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(calls.length, 0);
});

test("missing game update returns 404; foreign key deletion returns 409", async () => {
  reset(() => ({ rows: [], rowCount: 0 }));
  let res = response();
  await games.updateGame({ params: { id: "123" }, body: gameBody }, res);
  assert.equal(res.statusCode, 404);
  reset(() => { throw Object.assign(Error("FK"), { code: "23503" }); });
  res = response();
  await games.deleteGame({ params: { id: "123" } }, res);
  assert.equal(res.statusCode, 409);
});

test("junction delete is restricted to correct game and relation", async () => {
  reset(() => ({ rows: [], rowCount: 1 }));
  const res = response();
  await games.removeGameDeveloper({ params: { id: "10", developerId: "2" } }, res);
  assert.equal(res.statusCode, 204);
  assert.match(calls[0].sql, /WHERE game_id = \$1 AND developer_id = \$2/);
  assert.deepEqual(calls[0].values, [10, 2]);
});

test("new cover image is inserted before changing the cover status", async () => {
  reset(sql => ({ rows: sql.startsWith("INSERT") ? [{ image_id: 401, is_cover: false }] : [], rowCount: 1 }));
  const res = response();
  await games.addGameImage({ params: { id: "10" }, body: {
    image_path: "/images/test.jpg", alt_text: "Cover", display_order: 0, is_cover: true
  } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.is_cover, true);
  assert.deepEqual(calls.map(c => c.sql.split(" ")[0]), ["SELECT", "INSERT", "UPDATE"]);
  assert.match(calls[2].sql, /SET is_cover = \(image_id = \$1\) WHERE game_id = \$2/);
  assert.deepEqual(calls[2].values, [401, 10]);
});

test("inserting a regular image leaves the cover unchanged", async () => {
  reset(sql => ({ rows: sql.startsWith("INSERT") ? [{ image_id: 401, is_cover: false }] : [], rowCount: 1 }));
  const res = response();
  await games.addGameImage({ params: { id: "10" }, body: {
    image_path: "/images/test.jpg", alt_text: "Screenshot", display_order: 0, is_cover: false
  } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.is_cover, false);
  assert.deepEqual(calls.map(c => c.sql.split(" ")[0]), ["SELECT", "INSERT"]);
});

test("failed image insert leaves the old cover untouched", async () => {
  reset(sql => {
    if (sql.startsWith("INSERT")) throw Object.assign(Error("duplicate"), { code: "23505" });
    return { rows: [{ game_id: 10 }], rowCount: 1 };
  });
  const res = response();
  await games.addGameImage({ params: { id: "10" }, body: {
    image_path: "/images/test.jpg", alt_text: "Cover", display_order: 0, is_cover: true
  } }, res);
  assert.equal(res.statusCode, 409);
  assert.deepEqual(calls.map(c => c.sql.split(" ")[0]), ["SELECT", "INSERT"]);
});

test("create product creates inventory using the generated product ID", async () => {
  reset(sql => ({ rows: sql.startsWith("INSERT INTO game_products") ? [{ product_id: 162 }] : [], rowCount: 1 }));
  const res = response();
  await products.createProduct({ body: productBody }, res);
  assert.equal(res.statusCode, 201);
  assert.deepEqual(calls.map(c => c.sql.split(" ")[0]), ["INSERT", "INSERT"]);
  assert.deepEqual(calls[1].values, [162]);
});

test("product creation reports an error if inventory creation fails", async () => {
  reset(sql => {
    if (sql.startsWith("INSERT INTO inventory")) throw Object.assign(Error("conflict"), { code: "23505" });
    return { rows: [{ product_id: 162 }], rowCount: 1 };
  });
  const res = response();
  await products.createProduct({ body: productBody }, res);
  assert.equal(res.statusCode, 409);
  assert.equal(calls.length, 2);
});

test("product with related sales, carts or copies is rejected before deleting anything", async () => {
  for (const table of ["sale_items", "cart_items", "game_copies"]) {
    reset(sql => ({ rows: [], rowCount: sql.includes("FROM " + table) ? 1 : 0 }));
    const res = response();
    await products.deleteProduct({ params: { id: "162" } }, res);
    assert.equal(res.statusCode, 409);
    assert.equal(calls.length, 3);
    assert.ok(calls.every(call => call.sql.startsWith("SELECT")));
  }
});

test("unused product deletes its rental rates and stock before the product", async () => {
  reset(sql => ({ rows: [], rowCount: sql.startsWith("DELETE") ? 1 : 0 }));
  const res = response();
  await products.deleteProduct({ params: { id: "162" } }, res);
  assert.equal(res.statusCode, 204);
  assert.deepEqual(calls.slice(3).map(c => c.sql), [
    "DELETE FROM rental_rates WHERE product_id = $1",
    "DELETE FROM inventory WHERE product_id = $1",
    "DELETE FROM game_products WHERE product_id = $1"
  ]);
  assert.ok(calls.every(call => call.values[0] === 162));
});

test("rate updates scope by both identifiers and return 404 if missing", async () => {
  reset(() => ({ rows: [], rowCount: 0 }));
  const res = response();
  await products.updateRentalRate({ params: { id: "162", rateId: "484" }, body: { price: 12 } }, res);
  assert.equal(res.statusCode, 404);
  assert.match(calls[0].sql, /WHERE product_id = \$2 AND rate_id = \$3/);
  assert.deepEqual(calls[0].values, [12, 162, 484]);
});

test("invalid price and rental duration return 400", async () => {
  reset(() => { throw Error("Unexpected query"); });
  let res = response();
  await products.createProduct({ body: { ...productBody, price: -1 } }, res);
  assert.equal(res.statusCode, 400);
  res = response();
  await products.createRentalRate({ params: { id: "162" }, body: { duration_days: 5, price: 12 } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(calls.length, 0);
});

test("all registered Games and Products routes reference actual handlers", () => {
  for (const [file, controller, count] of [
    ["games", games, 16], ["products", products, 9]
  ]) {
    const source = readFileSync(new URL("../routes/" + file + ".router.js", import.meta.url), "utf8");
    const matches = [...source.matchAll(/Router\.(get|post|put|delete)\("[^"]+", \w+Controller\.(\w+)\);/g)];
    assert.equal(matches.length, count);
    for (const match of matches) assert.equal(typeof controller[match[2]], "function");
  }
});

test("product prices can be numeric strings but booleans and excess precision are rejected", async () => {
  reset(sql => ({ rows: sql.startsWith("INSERT INTO game_products") ? [{ product_id: 162 }] : [], rowCount: 1 }));
  const res = response();
  await products.createProduct({ body: { ...productBody, price: "12.50" } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(calls[0].values[4], 12.5);

  for (const body of [
    { ...productBody, price: 12.345 },
    { ...productBody, price: true },
    { ...productBody, game_id: true },
    { ...productBody, platform_id: [49] }
  ]) {
    reset(() => { throw Error("Unexpected query"); });
    const invalid = response();
    await products.createProduct({ body }, invalid);
    assert.equal(invalid.statusCode, 400);
    assert.equal(calls.length, 0);
  }
});

test("game release dates are returned as text so the day does not change with the timezone", async () => {
  reset(() => ({ rows: [{ game_id: 1, release_date: new Date(2026, 0, 1) }], rowCount: 1 }));
  const res = response();
  await games.getGameById({ params: { id: "1" } }, res);
  assert.equal(res.statusCode, 200);
  assert.match(calls[0].sql, /release_date/);
  assert.equal(res.body.release_date, "2026-01-01");
});

test("games gather platforms and genres without duplicates from joined rows", async () => {
  const game = {
    game_id: 1, title: "Test game", description: "", release_date: new Date(2026, 0, 1),
    age_rating_id: 1, cover_image: null, age_rating: "3"
  };
  reset(() => ({ rows: [
    { ...game, platform: "PC", genre: "Action" },
    { ...game, platform: "PC", genre: "Adventure" },
    { ...game, platform: "PS5", genre: "Action" }
  ], rowCount: 3 }));
  const res = response();
  await games.getAllGames({}, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.length, 1);
  assert.deepEqual(res.body[0].platforms, ["PC", "PS5"]);
  assert.deepEqual(res.body[0].genres, ["Action", "Adventure"]);
  assert.equal(res.body[0].release_date, "2026-01-01");
});
