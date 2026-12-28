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

// Aflever spillet, frigiv kopien og opret eventuelt en bøde.
// De tre ændringer sker i én SQL-sætning, så de ikke bliver halvt gennemført.
export async function returnRental(itemId) {
  const result = await db.query(`
    WITH returned_rental AS (
      UPDATE rental_items
      SET status = 'Returned', returned_at = CURRENT_TIMESTAMP
      WHERE rental_item_id = $1 AND status = 'Active'
      RETURNING *
    ),
    released_copy AS (
      UPDATE game_copies
      SET status = 'Available'
      FROM returned_rental
      WHERE game_copies.copy_id = returned_rental.copy_id
      RETURNING game_copies.copy_id, game_copies.status
    ),
    new_fine AS (
      INSERT INTO fines (
        rental_item_id, days_overdue, daily_rate, maximum_amount, amount
      )
      SELECT returned_rental.rental_item_id,
             CEIL(EXTRACT(EPOCH FROM (returned_rental.returned_at - returned_rental.due_date)) / 86400)::integer,
             20,
             game_products.price,
             LEAST(game_products.price,
                   CEIL(EXTRACT(EPOCH FROM (returned_rental.returned_at - returned_rental.due_date)) / 86400) * 20)
      FROM returned_rental
      JOIN game_copies ON returned_rental.copy_id = game_copies.copy_id
      JOIN game_products ON game_copies.product_id = game_products.product_id
      WHERE returned_rental.returned_at > returned_rental.due_date
        AND game_products.price > 0
      RETURNING fine_id, days_overdue, amount
    )
    SELECT returned_rental.*, released_copy.status AS copy_status,
           new_fine.fine_id, new_fine.days_overdue,
           COALESCE(new_fine.amount, 0) AS fine_amount
    FROM returned_rental
    JOIN released_copy ON returned_rental.copy_id = released_copy.copy_id
    LEFT JOIN new_fine ON true
  `, [itemId]);
  return result.rows[0];
}
