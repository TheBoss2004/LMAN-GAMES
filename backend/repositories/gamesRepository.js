import db from "../db.js";

export async function getAllGames() {
  const result = await db.query(`
    SELECT
      g.game_id,
      g.title,
      g.description,
      CAST(g.release_date AS text) AS release_date,
      g.age_rating_id,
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
    SELECT game_id, title, description,
      CAST(release_date AS text) AS release_date, age_rating_id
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
    RETURNING game_id, title, description,
      CAST(release_date AS text) AS release_date, age_rating_id
  `, [title, description, releaseDate, ageRatingId]);

  return result.rows[0];
}

export async function updateGame(id, title, description, releaseDate, ageRatingId) {
  const result = await db.query(`
    UPDATE games
    SET title = $1, description = $2, release_date = $3, age_rating_id = $4
    WHERE game_id = $5
    RETURNING game_id, title, description,
      CAST(release_date AS text) AS release_date, age_rating_id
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
  // Tjek først, at spillet findes.
  const game = await db.query(`
    SELECT game_id
    FROM games
    WHERE game_id = $1
  `, [gameId]);

  if (game.rowCount === 0) {
    return undefined;
  }

  // Tilføj billedet først, uden at ændre det eksisterende cover.
  const result = await db.query(`
    INSERT INTO game_images (game_id, image_path, alt_text, display_order, is_cover)
    VALUES ($1, $2, $3, $4, false)
    RETURNING *
  `, [gameId, imagePath, altText, displayOrder]);

  const image = result.rows[0];

  if (isCover) {
    // Det nye billede bliver cover, og de andre billeder bliver ikke cover.
    await db.query(`
      UPDATE game_images
      SET is_cover = (image_id = $1)
      WHERE game_id = $2
    `, [image.image_id, gameId]);

    image.is_cover = true;
  }

  return image;
}

export async function removeGameImage(gameId, imageId) {
  const result = await db.query(`
    DELETE FROM game_images
    WHERE game_id = $1 AND image_id = $2
  `, [gameId, imageId]);

  return result.rowCount;
}
