// Databasefunktioner for aldersmærkninger.
import db from "../db.js";

// Hent alle aldersmærkninger.
export async function getAllAgeRatings() {
  const result = await db.query("SELECT * FROM age_ratings");
  return result.rows;
}

// Hent én aldersmærkning ud fra dens ID.
export async function getAgeRatingById(id) {
  const result = await db.query(
    "SELECT * FROM age_ratings WHERE age_rating_id = $1",
    [id]
  );
  return result.rows[0];
}

// ID sendes med i body, da databasen ikke opretter det automatisk.
export async function createAgeRating(id, system, label, minimumAge) {
  const result = await db.query(`
    INSERT INTO age_ratings (age_rating_id, system, label, minimum_age)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `, [id, system, label, minimumAge]);
  return result.rows[0];
}

// Opdater den valgte aldersmærkning.
export async function updateAgeRating(id, system, label, minimumAge) {
  const result = await db.query(`
    UPDATE age_ratings
    SET system = $1, label = $2, minimum_age = $3
    WHERE age_rating_id = $4
    RETURNING *
  `, [system, label, minimumAge, id]);
  return result.rows[0];
}

// Slet den valgte aldersmærkning.
export async function deleteAgeRating(id) {
  const result = await db.query(
    "DELETE FROM age_ratings WHERE age_rating_id = $1",
    [id]
  );
  return result.rowCount;
}
