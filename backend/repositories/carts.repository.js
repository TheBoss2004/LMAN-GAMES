// Databaseadgang for indkøbskurve; bruger carts og cart_items.
import db from "../db.js";

export async function customerExists(customerId) {
  const result = await db.query(`
    SELECT customer_id
    FROM customers
    WHERE customer_id = $1
  `, [customerId]);

  return result.rowCount > 0;
}

export async function getCart(customerId) {
  const result = await db.query(`
    SELECT *
    FROM carts
    WHERE customer_id = $1
  `, [customerId]);

  return result.rows[0];
}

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
      ci.*,
      gp.game_id,
      g.title,
      p.name AS platform,
      gp.price AS purchase_price,
      rr.price AS rental_price,
      (
        SELECT gi.image_path
        FROM game_images gi
        WHERE gi.game_id = gp.game_id AND gi.is_cover = true
        ORDER BY gi.display_order
        LIMIT 1
      ) AS cover_image
    FROM cart_items ci
    JOIN game_products gp ON ci.product_id = gp.product_id
    JOIN games g ON gp.game_id = g.game_id
    JOIN platforms p ON gp.platform_id = p.platform_id
    LEFT JOIN rental_rates rr ON ci.product_id = rr.product_id
      AND ci.duration_days = rr.duration_days
    WHERE ci.cart_id = $1
    ORDER BY ci.cart_item_id
  `, [cartId]);

  return result.rows;
}

export async function getCartItem(cartId, itemId) {
  const result = await db.query(`
    SELECT *
    FROM cart_items
    WHERE cart_id = $1 AND cart_item_id = $2
  `, [cartId, itemId]);

  return result.rows[0];
}

export async function getCartItemByProduct(cartId, productId, itemType) {
  const result = await db.query(`
    SELECT *
    FROM cart_items
    WHERE cart_id = $1 AND product_id = $2 AND item_type = $3
  `, [cartId, productId, itemType]);

  return result.rows[0];
}

export async function addCartItem(cartId, productId, itemType, quantity, durationDays) {
  const result = await db.query(`
    INSERT INTO cart_items (cart_id, product_id, item_type, quantity, duration_days)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `, [cartId, productId, itemType, quantity, durationDays]);

  return result.rows[0];
}

export async function updateCartItem(cartId, itemId, quantity, durationDays) {
  const result = await db.query(`
    UPDATE cart_items
    SET quantity = $1, duration_days = $2
    WHERE cart_id = $3 AND cart_item_id = $4
    RETURNING *
  `, [quantity, durationDays, cartId, itemId]);

  return result.rows[0];
}

export async function removeCartItem(cartId, itemId) {
  const result = await db.query(`
    DELETE FROM cart_items
    WHERE cart_id = $1 AND cart_item_id = $2
  `, [cartId, itemId]);

  return result.rowCount;
}
