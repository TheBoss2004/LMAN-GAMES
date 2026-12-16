// Databaseadgang for produkter; bruger game_products, rental_rates, inventory.
import db from "../db.js";

// getAllProducts - hent produkter fra game_products
export async function getAllProducts() {
  const result = await db.query(`
    SELECT
      gp.product_id,
      gp.game_id,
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

// getProductById - find produkt i game_products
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

export async function filterProductsByPrice(minPrice, maxPrice) {
  const products = await getAllProducts();

  return products.filter(product =>
    Number(product.purchase_price) >= minPrice &&
    Number(product.purchase_price) <= maxPrice
  );
}

export async function filterProductsByRentalPrice(minPrice, maxPrice) {
  const products = await getAllProducts();

  return products.filter(product =>
    product.rental_price_7 !== null &&
    Number(product.rental_price_7) >= minPrice &&
    Number(product.rental_price_7) <= maxPrice
  );
}

export async function sortProductsByPrice(order) {
  const products = await getAllProducts();

  if (order === "desc") {
    return products.sort((a, b) =>
      Number(b.purchase_price) - Number(a.purchase_price)
    );
  }

  return products.sort((a, b) =>
    Number(a.purchase_price) - Number(b.purchase_price)
  );
}

export async function sortProductsByRentalPrice(order) {
  const products = await getAllProducts();

  const rentalProducts = products.filter(product =>
    product.rental_price_7 !== null
  );

  if (order === "desc") {
    return rentalProducts.sort((a, b) =>
      Number(b.rental_price_7) - Number(a.rental_price_7)
    );
  }

  return rentalProducts.sort((a, b) =>
    Number(a.rental_price_7) - Number(b.rental_price_7)
  );
}
// createProduct - opret produkt og lagerrække i inventory
// updateProduct - ret række i game_products
// deleteProduct - slet produkt uden ON DELETE CASCADE
// getRentalRates - hent rækker fra rental_rates
// createRentalRate - opret lejepris i rental_rates
// updateRentalRate - ret lejepris i rental_rates
// Lejeperioder er 7, 14 eller 28 dage.
