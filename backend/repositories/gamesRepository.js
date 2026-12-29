import db from "../db.js";

// Hent alle spil med deres oplysninger.
export async function getAllGames() {
  const result = await db.query(`
    SELECT
      games.game_id,
      games.title,
      games.description,
      CAST(games.release_date AS text) AS release_date,
      games.age_rating_id,
      game_images.image_path AS cover_image,
      -- Samler platforme og genrer i lister uden gentagelser.
      ARRAY_AGG(DISTINCT platforms.name) AS platforms,
      ARRAY_AGG(DISTINCT genres.name) AS genres,
      age_ratings.label AS age_rating
    FROM games
    LEFT JOIN game_images
      ON games.game_id = game_images.game_id
      AND game_images.is_cover = true
    LEFT JOIN game_products
      ON games.game_id = game_products.game_id
    LEFT JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    LEFT JOIN game_genres
      ON games.game_id = game_genres.game_id
    LEFT JOIN genres
      ON game_genres.genre_id = genres.genre_id
    LEFT JOIN age_ratings
      ON games.age_rating_id = age_ratings.age_rating_id
    GROUP BY games.game_id, game_images.image_path, age_ratings.label
    ORDER BY games.title ASC
  `);

  return result.rows;
}

// Hent ét spil ud fra spillets ID.
export async function getGameById(id) {
  const result = await db.query(`
    SELECT game_id, title, description,
      CAST(release_date AS text) AS release_date, age_rating_id
    FROM games
    WHERE game_id = $1
  `, [id]);

  return result.rows[0];
}

// Hent billederne til det valgte spil.
export async function getGameImages(gameId) {
  const result = await db.query(`
    SELECT *
    FROM game_images
    WHERE game_id = $1
    ORDER BY display_order ASC
  `, [gameId]);

  return result.rows;
}

// Hent udviklerne til det valgte spil.
export async function getGameDevelopers(gameId) {
  const result = await db.query(`
    SELECT developers.developer_id, developers.name
    FROM developers
    JOIN game_developers
      ON developers.developer_id = game_developers.developer_id
    WHERE game_developers.game_id = $1
  `, [gameId]);

  return result.rows;
}

// Hent udgiverne til det valgte spil.
export async function getGamePublishers(gameId) {
  const result = await db.query(`
    SELECT publishers.publisher_id, publishers.name
    FROM publishers
    JOIN game_publishers
      ON publishers.publisher_id = game_publishers.publisher_id
    WHERE game_publishers.game_id = $1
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

// Opdater oplysningerne om spillet.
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

// Tilføj en genre til et spil.
export async function addGameGenre(gameId, genreId) {
  const result = await db.query(`
    INSERT INTO game_genres (game_id, genre_id)
    VALUES ($1, $2)
    RETURNING *
  `, [gameId, genreId]);

  return result.rows[0];
}

// Fjern forbindelsen mellem spillet og genren.
export async function removeGameGenre(gameId, genreId) {
  const result = await db.query(`
    DELETE FROM game_genres
    WHERE game_id = $1 AND genre_id = $2
  `, [gameId, genreId]);

  return result.rowCount;
}

// Tilknyt en udvikler til et spil.
export async function addGameDeveloper(gameId, developerId) {
  const result = await db.query(`
    INSERT INTO game_developers (game_id, developer_id)
    VALUES ($1, $2)
    RETURNING *
  `, [gameId, developerId]);

  return result.rows[0];
}

// Fjern forbindelsen mellem spillet og udvikleren.
export async function removeGameDeveloper(gameId, developerId) {
  const result = await db.query(`
    DELETE FROM game_developers
    WHERE game_id = $1 AND developer_id = $2
  `, [gameId, developerId]);

  return result.rowCount;
}

// Tilknyt en udgiver til et spil.
export async function addGamePublisher(gameId, publisherId) {
  const result = await db.query(`
    INSERT INTO game_publishers (game_id, publisher_id)
    VALUES ($1, $2)
    RETURNING *
  `, [gameId, publisherId]);

  return result.rows[0];
}

// Fjern forbindelsen mellem spillet og udgiveren.
export async function removeGamePublisher(gameId, publisherId) {
  const result = await db.query(`
    DELETE FROM game_publishers
    WHERE game_id = $1 AND publisher_id = $2
  `, [gameId, publisherId]);

  return result.rowCount;
}

// Tilføj et billede til spillet.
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

// Fjern det valgte billede fra spillet.
export async function removeGameImage(gameId, imageId) {
  const result = await db.query(`
    DELETE FROM game_images
    WHERE game_id = $1 AND image_id = $2
  `, [gameId, imageId]);

  return result.rowCount;
}
