// Databaseadgang for indkøbskurve; bruger carts og cart_items.
import db from "../db.js";

// Tjek om kunden findes i databasen.
export async function customerExists(customerId) {
  const result = await db.query(`
    SELECT customer_id
    FROM customers
    WHERE customer_id = $1
  `, [customerId]);

  return result.rowCount > 0;
}

// Find kundens indkøbskurv.
export async function getCart(customerId) {
  const result = await db.query(`
    SELECT *
    FROM carts
    WHERE customer_id = $1
  `, [customerId]);

  return result.rows[0];
}

// Opret en kurv til kunden.
export async function createCart(customerId) {
  const result = await db.query(`
    INSERT INTO carts (customer_id)
    VALUES ($1)
    RETURNING *
  `, [customerId]);

  return result.rows[0];
}

// Hent varerne i kurven sammen med spil, platform og priser.
export async function getCartItems(cartId) {
  const result = await db.query(`
    SELECT
      cart_items.*,
      game_products.game_id,
      games.title,
      platforms.name AS platform,
      game_products.price AS purchase_price,
      rental_rates.price AS rental_price,
      (
        SELECT game_images.image_path
        FROM game_images
        WHERE game_images.game_id = game_products.game_id
        AND game_images.is_cover = true
        ORDER BY game_images.display_order
        LIMIT 1
      ) AS cover_image
    FROM cart_items
    JOIN game_products
      ON cart_items.product_id = game_products.product_id
    JOIN games
      ON game_products.game_id = games.game_id
    JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    LEFT JOIN rental_rates
      ON cart_items.product_id = rental_rates.product_id
      AND cart_items.duration_days = rental_rates.duration_days
    WHERE cart_items.cart_id = $1
    ORDER BY cart_items.cart_item_id
  `, [cartId]);

  return result.rows;
}

// Find en bestemt vare i kurven.
export async function getCartItem(cartId, itemId) {
  const result = await db.query(`
    SELECT *
    FROM cart_items
    WHERE cart_id = $1 AND cart_item_id = $2
  `, [cartId, itemId]);

  return result.rows[0];
}

// Find en vare i kurven ud fra produkt og type.
export async function getCartItemByProduct(cartId, productId, itemType) {
  const result = await db.query(`
    SELECT *
    FROM cart_items
    WHERE cart_id = $1 AND product_id = $2 AND item_type = $3
  `, [cartId, productId, itemType]);

  return result.rows[0];
}

// Tilføj en vare til kundens kurv.
export async function addCartItem(cartId, productId, itemType, quantity, durationDays) {
  const result = await db.query(`
    INSERT INTO cart_items (cart_id, product_id, item_type, quantity, duration_days)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `, [cartId, productId, itemType, quantity, durationDays]);

  return result.rows[0];
}

// Ret antal eller lejeperiode for en vare i kurven.
export async function updateCartItem(cartId, itemId, quantity, durationDays) {
  const result = await db.query(`
    UPDATE cart_items
    SET quantity = $1, duration_days = $2
    WHERE cart_id = $3 AND cart_item_id = $4
    RETURNING *
  `, [quantity, durationDays, cartId, itemId]);

  return result.rows[0];
}

// Fjern en vare fra kurven.
export async function removeCartItem(cartId, itemId) {
  const result = await db.query(`
    DELETE FROM cart_items
    WHERE cart_id = $1 AND cart_item_id = $2
  `, [cartId, itemId]);

  return result.rowCount;
}
