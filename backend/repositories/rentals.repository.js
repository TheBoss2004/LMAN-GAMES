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
      AND rental_items.due_date < CURRENT_TIMESTAMP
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

// Find en bestemt udlejning ud fra dens ID.
export async function getRentalItem(itemId) {
  const result = await db.query(`
    SELECT *
    FROM rental_items
    WHERE rental_item_id = $1
  `, [itemId]);
  return result.rows[0];
}

// Hent frist og aktuel pris for en forlængelse.
export async function extendRental(itemId, extensionDays) {
  const rentalResult = await db.query(`
    SELECT rental_items.rental_item_id,
           rental_items.due_date,
           rental_rates.price
    FROM rental_items
    JOIN game_copies ON rental_items.copy_id = game_copies.copy_id
    JOIN rental_rates ON game_copies.product_id = rental_rates.product_id
    WHERE rental_items.rental_item_id = $1
      AND rental_items.status = 'Active'
      AND rental_items.due_date >= CURRENT_TIMESTAMP
      AND rental_rates.duration_days = $2
      AND rental_rates.price > 0
  `, [itemId, extensionDays]);
  const rental = rentalResult.rows[0];
  if (!rental) {
    return undefined;
  }

  const newDueDate = new Date(rental.due_date);
  newDueDate.setDate(newDueDate.getDate() + extensionDays);

  // JavaScript gemmer tid med millisekunder. Tjek den gamle frist
  // inden for samme millisekund, så en anden forlængelse ikke overskrives.
  const oldDueDateEnd = new Date(rental.due_date.getTime() + 1);
  // Tjek også den gamle frist, så samtidige forlængelser ikke overskriver hinanden.
  const updated = await db.query(`
    UPDATE rental_items
    SET due_date = $1
    WHERE rental_item_id = $2 AND due_date >= $3 AND due_date < $4
      AND status = 'Active'
      AND due_date >= CURRENT_TIMESTAMP
    RETURNING *
  `, [newDueDate, itemId, rental.due_date, oldDueDateEnd]);
  if (!updated.rows[0]) {
    return undefined;
  }

  // Gem historikken for forlængelsen.
  const result = await db.query(`
    INSERT INTO rental_extensions (
      rental_item_id, extension_days, extension_price, previous_due_date, new_due_date
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `, [itemId, extensionDays, rental.price, rental.due_date, newDueDate]);
  return result.rows[0];
}

// Aflever spillet og gør kopien ledig. Bøder oprettes kun af admin.
export async function returnRental(itemId) {
  const result = await db.query(`
    UPDATE rental_items
    SET status = 'Returned', returned_at = CURRENT_TIMESTAMP
    WHERE rental_item_id = $1 AND status = 'Active'
    RETURNING *
  `, [itemId]);
  const rental = result.rows[0];

  if (!rental) {
    return undefined;
  }

  const copy = await db.query(`
    UPDATE game_copies
    SET status = 'Available'
    WHERE copy_id = $1 AND status = 'Rented'
    RETURNING status
  `, [rental.copy_id]);

  if (!copy.rows[0]) {
    throw new Error("Game copy could not be released");
  }

  rental.copy_status = copy.rows[0].status;
  return rental;
}
