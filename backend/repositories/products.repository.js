// Databaseadgang for produkter; bruger game_products, rental_rates, inventory.
import db from "../db.js";

// getAllProducts - hent produkter fra game_products
export async function getAllProducts() {
  const result = await db.query(`
    SELECT
      game_products.product_id,
      game_products.game_id,
      game_products.platform_id,
      games.title,
      platforms.name AS platform,
      game_products.sku,
      game_products.edition,
      game_products.price AS purchase_price,
      inventory.quantity AS purchase_stock,

      (
        SELECT COUNT(*)
        FROM game_copies
        WHERE game_copies.product_id = game_products.product_id
        AND game_copies.status = 'Available'
      ) AS available_rentals,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 7
      ) AS rental_price_7,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 14
      ) AS rental_price_14,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 28
      ) AS rental_price_28

    FROM game_products
    JOIN games
      ON game_products.game_id = games.game_id
    JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    LEFT JOIN inventory
      ON game_products.product_id = inventory.product_id
    ORDER BY games.title ASC, platforms.name ASC
  `);

  return result.rows;
}

// Hent et produkt og dets priser og lager.
export async function getProductById(productId) {
  const result = await db.query(`
    SELECT
      game_products.product_id,
      game_products.game_id,
      game_products.platform_id,
      games.title,
      platforms.name AS platform,
      game_products.sku,
      game_products.edition,
      game_products.price AS purchase_price,
      inventory.quantity AS purchase_stock,

      (
        SELECT COUNT(*)
        FROM game_copies
        WHERE game_copies.product_id = game_products.product_id
        AND game_copies.status = 'Available'
      ) AS available_rentals,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 7
      ) AS rental_price_7,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 14
      ) AS rental_price_14,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 28
      ) AS rental_price_28

    FROM game_products
    JOIN games
      ON game_products.game_id = games.game_id
    JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    LEFT JOIN inventory
      ON game_products.product_id = inventory.product_id
    WHERE game_products.product_id = $1
    ORDER BY games.title ASC, platforms.name ASC
  `, [productId]);

  return result.rows[0];
}

// getProductsByGameId - find produkter til et spil
export async function getProductsByGameId(gameId) {
  const result = await db.query(`
    SELECT
      game_products.product_id,
      game_products.game_id,
      platforms.name AS platform,
      game_products.price AS purchase_price,
      inventory.quantity AS purchase_stock,

      (
        SELECT COUNT(*)
        FROM game_copies
        WHERE game_copies.product_id = game_products.product_id
        AND game_copies.status = 'Available'
      ) AS available_rentals,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 7
      ) AS rental_price_7,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 14
      ) AS rental_price_14,

      (
        SELECT rental_rates.price
        FROM rental_rates
        WHERE rental_rates.product_id = game_products.product_id
        AND rental_rates.duration_days = 28
      ) AS rental_price_28

    FROM game_products

    JOIN platforms
      ON game_products.platform_id = platforms.platform_id

    LEFT JOIN inventory
      ON game_products.product_id = inventory.product_id

    WHERE game_products.game_id = $1
    ORDER BY platforms.name ASC
  `, [gameId]);

  return result.rows;
}

// Opret produktet og derefter en lagerpost til produktet.
export async function createProduct(gameId, platformId, sku, edition, price) {
  const result = await db.query(`
    INSERT INTO game_products (game_id, platform_id, sku, edition, price)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `, [gameId, platformId, sku, edition, price]);

  const product = result.rows[0];

  // Brug det product_id, databasen lige har oprettet.
  await db.query(`
    INSERT INTO inventory (product_id)
    VALUES ($1)
  `, [product.product_id]);

  return product;
}

// Opdater produktets oplysninger.
export async function updateProduct(id, gameId, platformId, sku, edition, price) {
  const result = await db.query(`
    UPDATE game_products
    SET game_id = $1, platform_id = $2, sku = $3, edition = $4, price = $5
    WHERE product_id = $6
    RETURNING *
  `, [gameId, platformId, sku, edition, price, id]);

  return result.rows[0];
}

// Tjek om produktet stadig bruges, inden vi sletter det.
export async function isProductInUse(id) {
  const carts = await db.query(`
    SELECT product_id
    FROM cart_items
    WHERE product_id = $1
    LIMIT 1
  `, [id]);

  const sales = await db.query(`
    SELECT product_id
    FROM sale_items
    WHERE product_id = $1
    LIMIT 1
  `, [id]);

  const copies = await db.query(`
    SELECT product_id
    FROM game_copies
    WHERE product_id = $1
    LIMIT 1
  `, [id]);

  return carts.rowCount > 0 || sales.rowCount > 0 || copies.rowCount > 0;
}

// Slet produktets lejepriser og lagerpost før produktet.
export async function deleteProduct(id) {
  await db.query(`
    DELETE FROM rental_rates
    WHERE product_id = $1
  `, [id]);

  await db.query(`
    DELETE FROM inventory
    WHERE product_id = $1
  `, [id]);

  const result = await db.query(`
    DELETE FROM game_products
    WHERE product_id = $1
  `, [id]);

  return result.rowCount;
}

// Hent lejepriserne for et produkt.
export async function getRentalRates(productId) {
  const result = await db.query(
    "SELECT * FROM rental_rates WHERE product_id = $1 ORDER BY duration_days",
    [productId]);
  return result.rows;
}

// Opret en pris for en bestemt lejeperiode.
export async function createRentalRate(productId, durationDays, price) {
  const result = await db.query(`
    INSERT INTO rental_rates (product_id, duration_days, price)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [productId, durationDays, price]);

  return result.rows[0];
}

// Opdater lejeprisen for den valgte periode.
export async function updateRentalRate(productId, rateId, price) {
  const result = await db.query(`
    UPDATE rental_rates
    SET price = $1
    WHERE product_id = $2 AND rate_id = $3
    RETURNING *
  `, [price, productId, rateId]);

  return result.rows[0];
}
