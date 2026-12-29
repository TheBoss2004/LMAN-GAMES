import db from "../db.js";

export async function getNotificationsByCustomer(customerId) {
  const result = await db.query(`
    SELECT *
    FROM notifications
    WHERE customer_id = $1
    ORDER BY created_at DESC, notification_id DESC
  `, [customerId]);
  return result.rows;
}

export async function getNotificationByEvent(eventKey) {
  const result = await db.query(`
    SELECT *
    FROM notifications
    WHERE event_key = $1
  `, [eventKey]);
  return result.rows[0];
}

export async function createNotification(customerId, title, message, eventKey) {
  const result = await db.query(`
    INSERT INTO notifications (customer_id, title, message, event_key)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `, [customerId, title, message, eventKey]);
  return result.rows[0];
}

export async function markNotificationRead(notificationId) {
  const result = await db.query(`
    UPDATE notifications
    SET is_read = true
    WHERE notification_id = $1
    RETURNING *
  `, [notificationId]);
  return result.rows[0];
}
