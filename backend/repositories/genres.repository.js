// Databasefunktioner for genrer; bruger genres.
import db from "../db.js";

// Hent alle genrer
export async function getAllGenres() {
  const result = await db.query("SELECT * FROM genres");
  return result.rows;
}

// Hent én genre ud fra genre_id
export async function getGenreById(id) {
  const result = await db.query("SELECT * FROM genres WHERE genre_id = $1", [
    id,
  ]);
  return result.rows[0];
}

// Opret en ny genre; genre_id angives, det er ikke auto
export async function createGenre(genreId, name) {
  const result = await db.query(
    "INSERT INTO genres (genre_id, name) VALUES ($1, $2) RETURNING *",
    [genreId, name],
  );
  return result.rows[0];
}

// Opdatér navnet på en genre
export async function updateGenre(id, name) {
  const result = await db.query(
    "UPDATE genres SET name = $1 WHERE genre_id = $2 RETURNING *",
    [name, id],
  );
  return result.rows[0];
}

// Slet en genre; returnerer antal slettede rækker
export async function deleteGenre(id) {
  const result = await db.query("DELETE FROM genres WHERE genre_id = $1", [id]);
  return result.rowCount;
}
