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