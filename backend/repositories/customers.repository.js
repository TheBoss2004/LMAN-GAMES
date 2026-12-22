// Databaseadgang for kunder; bruger customers.
import db from "../db.js";

// getAllCustomers - hent alle rækker fra customers
export async function getAllCustomers() {
    const result = await db.query(`
        SELECT customer_id, first_name, last_name,
          CAST(date_of_birth AS text) AS date_of_birth, email, phone
        FROM customers
    `);
    return result.rows;
}

// getCustomerById - find række i customers
export async function getCustomerById(customerId) {
    const result = await db.query(`
        SELECT customer_id, first_name, last_name,
          CAST(date_of_birth AS text) AS date_of_birth, email, phone
        FROM customers
        WHERE customer_id = $1
    `, [customerId]);
    return result.rows[0];
}

// createCustomer - opret række i customers
export async function createCustomer(firstName, lastName, dateOfBirth, email, phone) {
  const result = await db.query(`
    INSERT INTO customers (first_name, last_name, date_of_birth, email, phone)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING customer_id, first_name, last_name,
      CAST(date_of_birth AS text) AS date_of_birth, email, phone
  `, [firstName, lastName, dateOfBirth, email, phone]);

  return result.rows[0];
}

// updateCustomer - ret række i customers
export async function updateCustomer(customerId, firstName, lastName, dateOfBirth, email, phone) {
  const result = await db.query(`
    UPDATE customers
    SET first_name = $1,
        last_name = $2,
        date_of_birth = $3,
        email = $4,
        phone = $5
    WHERE customer_id = $6
    RETURNING customer_id, first_name, last_name,
      CAST(date_of_birth AS text) AS date_of_birth, email, phone
  `, [firstName, lastName, dateOfBirth, email, phone, customerId]);

  return result.rows[0];
}

// deleteCustomer - slet række fra customers; ingen ON DELETE CASCADE
export async function deleteCustomer(customerId) {
    const result = await db.query(`
        DELETE FROM customers
        WHERE customer_id = $1
    `, [customerId]);
    return result.rowCount;
}
