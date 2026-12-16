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

export async function getGameImages(req, res) {
  try {
    const gameId = req.params.id;
    const images = await gamesRepository.getGameImages(gameId);

    res.status(200).json(images);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getGameDevelopers(req, res) {
  try {
    const gameId = req.params.id;
    const developers = await gamesRepository.getGameDevelopers(gameId);

    res.status(200).json(developers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getGamePublishers(req, res) {
  try {
    const gameId = req.params.id;
    const publishers = await gamesRepository.getGamePublishers(gameId);

    res.status(200).json(publishers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function searchGames(req, res) {
  try {
    const search = req.params.search;
    const games = await gamesRepository.searchGames(search);

    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function filterGamesByPlatform(req, res) {
  try {
    const platform = req.params.platform;
    const games = await gamesRepository.filterGamesByPlatform(platform);

    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
export async function filterGamesByGenre(req, res) {
  try {
    const genre = req.params.genre;
    const games = await gamesRepository.filterGamesByGenre(genre);

    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function sortGamesByName(req, res) {
  try {
    const order = req.params.order;
    const games = await gamesRepository.sortGamesByName(order);

    res.status(200).json(games);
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
