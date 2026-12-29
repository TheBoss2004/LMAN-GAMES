// Databasefunktioner for udgivere.
import db from "../db.js";

// Hent alle spiludgivere.
export async function getAllPublishers() {
  const result = await db.query("SELECT * FROM publishers");
  return result.rows;
}

// Hent én udgiver ud fra dens ID.
export async function getPublisherById(id) {
  const result = await db.query(
    "SELECT * FROM publishers WHERE publisher_id = $1",
    [id]
  );
  return result.rows[0];
}

// ID sendes med i body, da databasen ikke opretter det automatisk.
export async function createPublisher(id, name, country) {
  const result = await db.query(`
    INSERT INTO publishers (publisher_id, name, country)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [id, name, country]);
  return result.rows[0];
}

// Opdater udgiverens oplysninger.
export async function updatePublisher(id, name, country) {
  const result = await db.query(`
    UPDATE publishers
    SET name = $1, country = $2
    WHERE publisher_id = $3
    RETURNING *
  `, [name, country, id]);
  return result.rows[0];
}

// Slet den valgte udgiver.
export async function deletePublisher(id) {
  const result = await db.query(
    "DELETE FROM publishers WHERE publisher_id = $1",
    [id]
  );
  return result.rowCount;
}
