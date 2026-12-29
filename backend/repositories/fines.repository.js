import db from "../db.js";

// Hent alle bøder.
export async function getAllFines() {
  const result = await db.query(`
    SELECT fines.*, orders.customer_id
    FROM fines
    JOIN rental_items ON fines.rental_item_id = rental_items.rental_item_id
    JOIN rentals ON rental_items.rental_id = rentals.rental_id
    JOIN orders ON rentals.order_id = orders.order_id
    ORDER BY fines.fine_id
  `);
  return result.rows;
}

// Hent bøder for den valgte kunde.
export async function getFinesByCustomer(customerId) {
  const result = await db.query(`
    SELECT fines.*, orders.customer_id
    FROM fines
    JOIN rental_items ON fines.rental_item_id = rental_items.rental_item_id
    JOIN rentals ON rental_items.rental_id = rentals.rental_id
    JOIN orders ON rentals.order_id = orders.order_id
    WHERE orders.customer_id = $1
    ORDER BY fines.fine_id
  `, [customerId]);
  return result.rows;
}

// Hent afleveringsfristen og datoen for en udlejning.
export async function getRentalForFine(itemId) {
  const result = await db.query(`
    SELECT due_date, returned_at, CURRENT_TIMESTAMP::timestamp AS current_time
    FROM rental_items
    WHERE rental_item_id = $1
  `, [itemId]);
  return result.rows[0];
}

// Gem bøden med det beløb, som admin indtaster.
export async function createFine(itemId, daysOverdue, amount) {
  const result = await db.query(`
    INSERT INTO fines (rental_item_id, days_overdue, amount)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [itemId, daysOverdue, amount]);
  return result.rows[0];
}

// Markér den valgte bøde som betalt.
export async function payFine(fineId) {
  const result = await db.query(`
    UPDATE fines
    SET is_paid = true, paid_at = CURRENT_TIMESTAMP
    WHERE fine_id = $1 AND is_paid = false
    RETURNING *
  `, [fineId]);
  return result.rows[0];
}
