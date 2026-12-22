// Controllere for spil; bruger games, game_genres, game_developers, game_publishers, game_images.
import * as gamesRepository from "../repositories/gamesRepository.js";
import { badRequest, integer, requiredText, optionalText, optionalDate, sendError, notFound } from "../utils/catalogueValidation.js";

export async function getAllGames(req, res) {
  try {
    const games = await gamesRepository.getAllGames();
    res.status(200).json(games);
  } catch (error) {
    sendError(res, error);
  }
}

export async function getGameById(req, res) {
  try {
    const id = integer(req.params.id, "game_id");
    const game = await gamesRepository.getGameById(id);

    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }

    res.status(200).json(game);
  } catch (error) {
    sendError(res, error);
  }
}

export async function getGameImages(req, res) {
  try {
    const gameId = integer(req.params.id, "game_id");
    const images = await gamesRepository.getGameImages(gameId);

    res.status(200).json(images);
  } catch (error) {
    sendError(res, error);
  }
}

export async function getGameDevelopers(req, res) {
  try {
    const gameId = integer(req.params.id, "game_id");
    const developers = await gamesRepository.getGameDevelopers(gameId);

    res.status(200).json(developers);
  } catch (error) {
    sendError(res, error);
  }
}

export async function getGamePublishers(req, res) {
  try {
    const gameId = integer(req.params.id, "game_id");
    const publishers = await gamesRepository.getGamePublishers(gameId);

    res.status(200).json(publishers);
  } catch (error) {
    sendError(res, error);
  }
}

function gameData(body = {}) {
  const { title, description, release_date, age_rating_id } = body;
  return {
    title: requiredText(title, "title", 150),
    description: optionalText(description, "description"),
    release_date: optionalDate(release_date),
    age_rating_id: age_rating_id == null ? null : integer(age_rating_id, "age_rating_id")
  };
}

export async function createGame(req, res) {
  try {
    const game = await gamesRepository.createGame(gameData(req.body));
    res.status(201).json(game);
  } catch (error) {
    sendError(res, error);
  }
}

export async function updateGame(req, res) {
  try {
    const game = await gamesRepository.updateGame(integer(req.params.id, "game_id"), gameData(req.body));
    if (!game) return notFound(res, "Game not found");
    res.status(200).json(game);
  } catch (error) {
    sendError(res, error);
  }
}

export async function deleteGame(req, res) {
  try {
    const deleted = await gamesRepository.deleteGame(integer(req.params.id, "game_id"));
    if (!deleted) return notFound(res, "Game not found");
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
}

export async function addGameGenre(req, res) {
  try {
    const row = await gamesRepository.addGameGenre(integer(req.params.id, "game_id"), integer(req.body?.genre_id, "genre_id"));
    res.status(201).json(row);
  } catch (error) {
    sendError(res, error);
  }
}

export async function removeGameGenre(req, res) {
  try {
    const deleted = await gamesRepository.removeGameGenre(integer(req.params.id, "game_id"), integer(req.params.genreId, "genre_id"));
    if (!deleted) return notFound(res, "Game genre not found");
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
}

export async function addGameDeveloper(req, res) {
  try {
    const row = await gamesRepository.addGameDeveloper(integer(req.params.id, "game_id"), integer(req.body?.developer_id, "developer_id"));
    res.status(201).json(row);
  } catch (error) {
    sendError(res, error);
  }
}

export async function removeGameDeveloper(req, res) {
  try {
    const deleted = await gamesRepository.removeGameDeveloper(integer(req.params.id, "game_id"), integer(req.params.developerId, "developer_id"));
    if (!deleted) return notFound(res, "Game developer not found");
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
}

export async function addGamePublisher(req, res) {
  try {
    const row = await gamesRepository.addGamePublisher(integer(req.params.id, "game_id"), integer(req.body?.publisher_id, "publisher_id"));
    res.status(201).json(row);
  } catch (error) {
    sendError(res, error);
  }
}

export async function removeGamePublisher(req, res) {
  try {
    const deleted = await gamesRepository.removeGamePublisher(integer(req.params.id, "game_id"), integer(req.params.publisherId, "publisher_id"));
    if (!deleted) return notFound(res, "Game publisher not found");
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
}

export async function addGameImage(req, res) {
  try {
    const { image_path, alt_text, display_order, is_cover = false } = req.body ?? {};
    if (typeof is_cover !== "boolean") badRequest("is_cover must be a boolean");
    const image = await gamesRepository.addGameImage(integer(req.params.id, "game_id"), {
      image_path: requiredText(image_path, "image_path"),
      alt_text: requiredText(alt_text, "alt_text", 255),
      display_order: integer(display_order, "display_order", 0),
      is_cover
    });
    if (!image) return notFound(res, "Game not found");
    res.status(201).json(image);
  } catch (error) {
    sendError(res, error);
  }
}

export async function removeGameImage(req, res) {
  try {
    const deleted = await gamesRepository.removeGameImage(integer(req.params.id, "game_id"), integer(req.params.imageId, "image_id"));
    if (!deleted) return notFound(res, "Game image not found");
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
}
