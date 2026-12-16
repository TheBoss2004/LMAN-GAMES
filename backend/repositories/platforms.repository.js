// Databasefunktioner for platforme; bruger platforms.
import db from "../db.js";

// getAllPlatforms - hent rækker fra platforms
// getPlatformById - find række i platforms
// createPlatform - tilføj række i platforms; platform_id angives, det er ikke auto
// updatePlatform - opdatér række i platforms
// deletePlatform - slet række fra platforms; ingen FK har ON DELETE CASCADE

// Hent alle platforme
export async function getAllPlatforms() {
  const result = await db.query("SELECT * FROM platforms");
  return result.rows;
}

// Hent en platform ud fra platform_id
export async function getPlatformById(id) {
  const result = await db.query(
    "SELECT * FROM platforms WHERE platform_id = $1",
    [id],
  );
  return result.rows[0];
}

// Opret en ny platform; platform_id angives, det er ikke auto
export async function createPlatform(platformId, name) {
  const result = await db.query(
    "INSERT INTO platforms (platform_id, name) VALUES ($1, $2) RETURNING *",
    [platformId, name],
  );
  return result.rows[0];
}

// Opdater navnet på en platform
export async function updatePlatform(id, name) {
  const result = await db.query(
    "UPDATE platforms SET name = $1 WHERE platform_id = $2 RETURNING *",
    [name, id],
  );
  return result.rows[0];
}

// Slet en platform; returnerer antal slettede rækker
export async function deletePlatform(id) {
  const result = await db.query(
    "DELETE FROM platforms WHERE platform_id = $1",
    [id],
  );
  return result.rowCount;
}
