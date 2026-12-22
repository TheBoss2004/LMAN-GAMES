import db from "../db.js";

export async function getAllGames() {
  const result = await db.query(`
    SELECT
      g.*,
      gi.image_path AS cover_image,
      ARRAY_AGG(DISTINCT p.name) AS platforms,
      ARRAY_AGG(DISTINCT ge.name) AS genres,
      ar.label AS age_rating
    FROM games g
    LEFT JOIN game_images gi
      ON g.game_id = gi.game_id
      AND gi.is_cover = true
    LEFT JOIN game_products gp
      ON g.game_id = gp.game_id
    LEFT JOIN platforms p
      ON gp.platform_id = p.platform_id
    LEFT JOIN game_genres gg
      ON g.game_id = gg.game_id
    LEFT JOIN genres ge
      ON gg.genre_id = ge.genre_id
    LEFT JOIN age_ratings ar
      ON g.age_rating_id = ar.age_rating_id
    GROUP BY g.game_id, gi.image_path, ar.label
    ORDER BY g.title ASC
  `);

  return result.rows;
}

export async function getGameById(id) {
  const result = await db.query(`
    SELECT *
    FROM games
    WHERE game_id = $1
  `, [id]);

  return result.rows[0];
}

export async function getGameImages(gameId) {
  const result = await db.query(`
    SELECT *
    FROM game_images
    WHERE game_id = $1
    ORDER BY display_order ASC
  `, [gameId]);

  return result.rows;
}

export async function getGameDevelopers(gameId) {
  const result = await db.query(`
    SELECT d.developer_id, d.name
    FROM developers d
    JOIN game_developers gd
      ON d.developer_id = gd.developer_id
    WHERE gd.game_id = $1
  `, [gameId]);

  return result.rows;
}

export async function getGamePublishers(gameId) {
  const result = await db.query(`
    SELECT p.publisher_id, p.name
    FROM publishers p
    JOIN game_publishers gp
      ON p.publisher_id = gp.publisher_id
    WHERE gp.game_id = $1
  `, [gameId]);

  return result.rows;
}

// Games: create, update and delete (the database generates game_id).
export async function createGame(title, description, releaseDate, ageRatingId) {
  const result = await db.query(`
    INSERT INTO games (title, description, release_date, age_rating_id)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `, [title, description, releaseDate, ageRatingId]);

  return result.rows[0];
}

export async function updateGame(id, title, description, releaseDate, ageRatingId) {
  const result = await db.query(`
    UPDATE games
    SET title = $1, description = $2, release_date = $3, age_rating_id = $4
    WHERE game_id = $5
    RETURNING *
  `, [title, description, releaseDate, ageRatingId, id]);

  return result.rows[0];
}

// Foreign keys prevent deleting games with dependent records.
export async function deleteGame(id) {
  const result = await db.query("DELETE FROM games WHERE game_id = $1", [id]);
  return result.rowCount;
}

export async function addGameGenre(gameId, genreId) {
  const result = await db.query(`
    INSERT INTO game_genres (game_id, genre_id)
    VALUES ($1, $2)
    RETURNING *
  `, [gameId, genreId]);

  return result.rows[0];
}

export async function removeGameGenre(gameId, genreId) {
  const result = await db.query(`
    DELETE FROM game_genres
    WHERE game_id = $1 AND genre_id = $2
  `, [gameId, genreId]);

  return result.rowCount;
}

export async function addGameDeveloper(gameId, developerId) {
  const result = await db.query(`
    INSERT INTO game_developers (game_id, developer_id)
    VALUES ($1, $2)
    RETURNING *
  `, [gameId, developerId]);

  return result.rows[0];
}

export async function removeGameDeveloper(gameId, developerId) {
  const result = await db.query(`
    DELETE FROM game_developers
    WHERE game_id = $1 AND developer_id = $2
  `, [gameId, developerId]);

  return result.rowCount;
}

export async function addGamePublisher(gameId, publisherId) {
  const result = await db.query(`
    INSERT INTO game_publishers (game_id, publisher_id)
    VALUES ($1, $2)
    RETURNING *
  `, [gameId, publisherId]);

  return result.rows[0];
}

export async function removeGamePublisher(gameId, publisherId) {
  const result = await db.query(`
    DELETE FROM game_publishers
    WHERE game_id = $1 AND publisher_id = $2
  `, [gameId, publisherId]);

  return result.rowCount;
}

export async function addGameImage(gameId, imagePath, altText, displayOrder, isCover) {
  // Lås spillet, så der kun kan tilføjes ét cover ad gangen.
  const client = await db.connect();
  try {
    // Start en transaktion, så alle ændringer enten lykkes eller fortrydes.
    await client.query("BEGIN");
    const game = await client.query("SELECT game_id FROM games WHERE game_id = $1 FOR UPDATE", [gameId]);
    if (game.rowCount === 0) {
      await client.query("ROLLBACK");
      return undefined;
    }
    if (isCover) {
      await client.query("UPDATE game_images SET is_cover = false WHERE game_id = $1 AND is_cover = true", [gameId]);
    }
    const result = await client.query(
      `INSERT INTO game_images (game_id, image_path, alt_text, display_order, is_cover)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [gameId, imagePath, altText, displayOrder, isCover]);
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function removeGameImage(gameId, imageId) {
  const result = await db.query(`
    DELETE FROM game_images
    WHERE game_id = $1 AND image_id = $2
  `, [gameId, imageId]);

  return result.rowCount;
}
