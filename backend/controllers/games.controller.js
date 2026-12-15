// Controllere for spil; bruger games, game_genres, game_developers, game_publishers, game_images.
import * as gamesRepository from "../repositories/gamesRepository.js";

export async function getAllGames(req, res) {
  try {
    const games = await gamesRepository.getAllGames();
    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getGameById(req, res) {
  try {
    const id = req.params.id;
    const game = await gamesRepository.getGameById(id);

    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    res.status(200).json(game);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// createGame - opret spil
// updateGame - ret spil
// deleteGame - slet spil (ingen ON DELETE CASCADE)
// addGameGenre - tilføj genre til spil
// removeGameGenre - fjern genre fra spil
// addGameDeveloper - tilføj udvikler til spil
// removeGameDeveloper - fjern udvikler fra spil
// addGamePublisher - tilføj udgiver til spil
// removeGamePublisher - fjern udgiver fra spil
// addGameImage - tilføj billede til spil
// removeGameImage - fjern billede fra spil
