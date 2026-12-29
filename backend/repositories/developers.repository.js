// Databasefunktioner for udviklere.
import db from "../db.js";

// Hent alle spiludviklere.
export async function getAllDevelopers() {
  const result = await db.query("SELECT * FROM developers");
  return result.rows;
}

// Hent én udvikler ud fra dens ID.
export async function getDeveloperById(id) {
  const result = await db.query(
    "SELECT * FROM developers WHERE developer_id = $1",
    [id]
  );
  return result.rows[0];
}

// ID sendes med i body, da databasen ikke opretter det automatisk.
export async function createDeveloper(id, name, country) {
  const result = await db.query(`
    INSERT INTO developers (developer_id, name, country)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [id, name, country]);
  return result.rows[0];
}

// Opdater udviklerens oplysninger.
export async function updateDeveloper(id, name, country) {
  const result = await db.query(`
    UPDATE developers
    SET name = $1, country = $2
    WHERE developer_id = $3
    RETURNING *
  `, [name, country, id]);
  return result.rows[0];
}

// Slet den valgte udvikler.
export async function deleteDeveloper(id) {
  const result = await db.query(
    "DELETE FROM developers WHERE developer_id = $1",
    [id]
  );
  return result.rowCount;
}
