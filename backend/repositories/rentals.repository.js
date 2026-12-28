import db from "../db.js";

// Hent udlejninger med oplysninger om kunde, spil og platform.
export async function getAllRentals() {
  const result = await db.query(`
    SELECT rental_items.*, rentals.order_id, orders.customer_id,
           orders.order_date, game_copies.product_id, games.game_id,
           games.title, platforms.name AS platform
    FROM rental_items
    JOIN rentals ON rental_items.rental_id = rentals.rental_id
    JOIN orders ON rentals.order_id = orders.order_id
    JOIN game_copies ON rental_items.copy_id = game_copies.copy_id
    JOIN game_products ON game_copies.product_id = game_products.product_id
    JOIN games ON game_products.game_id = games.game_id
    JOIN platforms ON game_products.platform_id = platforms.platform_id
    ORDER BY rental_items.rental_item_id
  `);
  return result.rows;
}

// Hent aktive udlejninger, hvor afleveringsfristen er overskredet.
export async function getOverdueRentals() {
  const result = await db.query(`
    SELECT rental_items.*, rentals.order_id, orders.customer_id,
           orders.order_date, game_copies.product_id, games.game_id,
           games.title, platforms.name AS platform
    FROM rental_items
    JOIN rentals ON rental_items.rental_id = rentals.rental_id
    JOIN orders ON rentals.order_id = orders.order_id
    JOIN game_copies ON rental_items.copy_id = game_copies.copy_id
    JOIN game_products ON game_copies.product_id = game_products.product_id
    JOIN games ON game_products.game_id = games.game_id
    JOIN platforms ON game_products.platform_id = platforms.platform_id
    WHERE rental_items.status = 'Active'
      AND rental_items.due_date < CURRENT_TIMESTAMP::timestamp
    ORDER BY rental_items.due_date
  `);
  return result.rows;
}

// Hent alle udlejninger for en bestemt kunde.
export async function getRentalsByCustomer(customerId) {
  const result = await db.query(`
    SELECT rental_items.*, rentals.order_id, orders.customer_id,
           orders.order_date, game_copies.product_id, games.game_id,
           games.title, platforms.name AS platform
    FROM rental_items
    JOIN rentals ON rental_items.rental_id = rentals.rental_id
    JOIN orders ON rentals.order_id = orders.order_id
    JOIN game_copies ON rental_items.copy_id = game_copies.copy_id
    JOIN game_products ON game_copies.product_id = game_products.product_id
    JOIN games ON game_products.game_id = games.game_id
    JOIN platforms ON game_products.platform_id = platforms.platform_id
    WHERE orders.customer_id = $1
    ORDER BY rental_items.rental_item_id DESC
  `, [customerId]);
  return result.rows;
}

export async function getRentalItem(itemId) {
  const result = await db.query(`
    SELECT *
    FROM rental_items
    WHERE rental_item_id = $1
  `, [itemId]);
  return result.rows[0];
}

// Forlæng fristen og gem prisen i rental_extensions i samme SQL-sætning.
// WITH gemmer resultatet fra UPDATE, så INSERT bruger den nye frist.
export async function extendRental(itemId, extensionDays) {
  const result = await db.query(`
    WITH updated_rental AS (
      UPDATE rental_items
      SET due_date = rental_items.due_date + $2::integer * INTERVAL '1 day'
      FROM game_copies
      JOIN rental_rates ON game_copies.product_id = rental_rates.product_id
      WHERE rental_items.rental_item_id = $1
        AND rental_items.copy_id = game_copies.copy_id
        AND rental_items.status = 'Active'
        AND rental_items.due_date >= CURRENT_TIMESTAMP::timestamp
        AND rental_rates.duration_days = $2
        AND rental_rates.price > 0
      RETURNING rental_items.rental_item_id, rental_items.due_date,
                rental_rates.price
    )
    INSERT INTO rental_extensions (
      rental_item_id, extension_days, extension_price,
      previous_due_date, new_due_date
    )
    SELECT rental_item_id, $2, price,
           due_date - $2::integer * INTERVAL '1 day', due_date
    FROM updated_rental
    RETURNING *
  `, [itemId, extensionDays]);
  return result.rows[0];
}

// Aflever spillet og gør kopien ledig. Bøder oprettes kun af admin.
export async function returnRental(itemId) {
  const result = await db.query(`
    WITH returned_rental AS (
      UPDATE rental_items
      SET status = 'Returned', returned_at = CURRENT_TIMESTAMP
      WHERE rental_item_id = $1 AND status = 'Active'
      RETURNING *
    ),
    available_copy AS (
      UPDATE game_copies
      SET status = 'Available'
      FROM returned_rental
      WHERE game_copies.copy_id = returned_rental.copy_id
      RETURNING game_copies.copy_id, game_copies.status
    )
    SELECT returned_rental.*, available_copy.status AS copy_status
    FROM returned_rental
    JOIN available_copy ON returned_rental.copy_id = available_copy.copy_id
  `, [itemId]);
  return result.rows[0];
}
