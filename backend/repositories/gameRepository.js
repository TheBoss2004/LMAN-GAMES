// Databaseadgang for spil; bruger games, game_genres, game_developers, game_publishers, game_images.
import db from "../db.js";

export async function getAllGames() {
  const result = await db.query(`
        SELECT *
        FROM games
        ORDER BY title ASC
    `);

  return result.rows;
}

// getAllGames - hent spil fra games
// getGameById - find spil i games og relaterede tabeller
// createGame - opret række i games
// updateGame - ret række i games
// deleteGame - slet spil uden ON DELETE CASCADE
// addGameGenre - tilføj relation i game_genres
// removeGameGenre - slet relation i game_genres
// addGameDeveloper - tilføj relation i game_developers
// removeGameDeveloper - slet relation i game_developers
// addGamePublisher - tilføj relation i game_publishers
// removeGamePublisher - slet relation i game_publishers
// addGameImage - tilføj række i game_images
// removeGameImage - slet række fra game_images
