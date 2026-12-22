// Databaseadgang for produkter; bruger game_products, rental_rates, inventory.
import db from "../db.js";

// getAllProducts - hent produkter fra game_products
export async function getAllProducts() {
  const result = await db.query(`
    SELECT
      gp.product_id,
      gp.game_id,
      gp.platform_id,
      g.title,
      p.name AS platform,
      gp.sku,
      gp.edition,
      gp.price AS purchase_price,
      i.quantity AS purchase_stock,

      (
        SELECT COUNT(*)
        FROM game_copies gc
        WHERE gc.product_id = gp.product_id
        AND gc.status = 'Available'
      ) AS available_rentals,

      (
        SELECT rr.price
        FROM rental_rates rr
        WHERE rr.product_id = gp.product_id
        AND rr.duration_days = 7
      ) AS rental_price_7,

      (
        SELECT rr.price
        FROM rental_rates rr
        WHERE rr.product_id = gp.product_id
        AND rr.duration_days = 14
      ) AS rental_price_14,

      (
        SELECT rr.price
        FROM rental_rates rr
        WHERE rr.product_id = gp.product_id
        AND rr.duration_days = 28
      ) AS rental_price_28

    FROM game_products gp
    JOIN games g
      ON gp.game_id = g.game_id
    JOIN platforms p
      ON gp.platform_id = p.platform_id
    LEFT JOIN inventory i
      ON gp.product_id = i.product_id
    ORDER BY g.title ASC, p.name ASC
  `);

  return result.rows;
}

export async function getProductById(productId) {
  const result = await db.query(`
    SELECT
      gp.product_id,
      gp.game_id,
      gp.platform_id,
      g.title,
      p.name AS platform,
      gp.sku,
      gp.edition,
      gp.price AS purchase_price,
      i.quantity AS purchase_stock,

      (
        SELECT COUNT(*)
        FROM game_copies gc
        WHERE gc.product_id = gp.product_id
        AND gc.status = 'Available'
      ) AS available_rentals,

      (
        SELECT rr.price
        FROM rental_rates rr
        WHERE rr.product_id = gp.product_id
        AND rr.duration_days = 7
      ) AS rental_price_7,

      (
        SELECT rr.price
        FROM rental_rates rr
        WHERE rr.product_id = gp.product_id
        AND rr.duration_days = 14
      ) AS rental_price_14,

      (
        SELECT rr.price
        FROM rental_rates rr
        WHERE rr.product_id = gp.product_id
        AND rr.duration_days = 28
      ) AS rental_price_28

    FROM game_products gp
    JOIN games g
      ON gp.game_id = g.game_id
    JOIN platforms p
      ON gp.platform_id = p.platform_id
    LEFT JOIN inventory i
      ON gp.product_id = i.product_id
    WHERE gp.product_id = $1
    ORDER BY g.title ASC, p.name ASC
  `, [productId]);

  return result.rows[0];
}

// getProductsByGameId - find produkter til et spil
export async function getProductsByGameId(gameId) {
  const result = await db.query(`
    SELECT
      gp.product_id,
      gp.game_id,
      p.name AS platform,
      gp.price AS purchase_price,
      i.quantity AS purchase_stock,

      (
        SELECT COUNT(*)
        FROM game_copies gc
        WHERE gc.product_id = gp.product_id
        AND gc.status = 'Available'
      ) AS available_rentals,

      r7.price AS rental_price_7,
      r14.price AS rental_price_14,
      r28.price AS rental_price_28

    FROM game_products gp

    JOIN platforms p
      ON gp.platform_id = p.platform_id

    LEFT JOIN inventory i
      ON gp.product_id = i.product_id

    LEFT JOIN rental_rates r7
      ON gp.product_id = r7.product_id
      AND r7.duration_days = 7

    LEFT JOIN rental_rates r14
      ON gp.product_id = r14.product_id
      AND r14.duration_days = 14

    LEFT JOIN rental_rates r28
      ON gp.product_id = r28.product_id
      AND r28.duration_days = 28

    WHERE gp.game_id = $1
    ORDER BY p.name ASC
  `, [gameId]);

  return result.rows;
}

// A new product and its initial inventory row must be created together.
export async function createProduct(gameId, platformId, sku, edition, price) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(`
      INSERT INTO game_products (game_id, platform_id, sku, edition, price)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [gameId, platformId, sku, edition, price]);

    // Database generates product_id; use it for the inventory row.
    const product = result.rows[0];
    await client.query("INSERT INTO inventory (product_id) VALUES ($1)", [product.product_id]);
    await client.query("COMMIT");
    return product;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function updateProduct(id, gameId, platformId, sku, edition, price) {
  const result = await db.query(`
    UPDATE game_products
    SET game_id = $1, platform_id = $2, sku = $3, edition = $4, price = $5
    WHERE product_id = $6
    RETURNING *
  `, [gameId, platformId, sku, edition, price, id]);

  return result.rows[0];
}

// Delete owned price/stock records atomically. Do not delete copies, carts
// or order history; their foreign keys prevent this deletion and roll it back.
export async function deleteProduct(id) {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const product = await client.query("SELECT product_id FROM game_products WHERE product_id = $1 FOR UPDATE", [id]);
    if (product.rowCount === 0) {
      await client.query("ROLLBACK");
      return 0;
    }
    await client.query("DELETE FROM rental_rates WHERE product_id = $1", [id]);
    await client.query("DELETE FROM inventory WHERE product_id = $1", [id]);
    const result = await client.query("DELETE FROM game_products WHERE product_id = $1", [id]);
    await client.query("COMMIT");
    return result.rowCount;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function getRentalRates(productId) {
  const result = await db.query(
    "SELECT * FROM rental_rates WHERE product_id = $1 ORDER BY duration_days",
    [productId]);
  return result.rows;
}

export async function createRentalRate(productId, durationDays, price) {
  const result = await db.query(`
    INSERT INTO rental_rates (product_id, duration_days, price)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [productId, durationDays, price]);

  return result.rows[0];
}

export async function updateRentalRate(productId, rateId, price) {
  const result = await db.query(`
    UPDATE rental_rates
    SET price = $1
    WHERE product_id = $2 AND rate_id = $3
    RETURNING *
  `, [price, productId, rateId]);

  return result.rows[0];
}
