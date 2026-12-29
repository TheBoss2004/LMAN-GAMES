// Controllere for spil.
import * as gamesRepository from "../repositories/gamesRepository.js";
import { validId, validDate } from "../utils/catalogueValidation.js";

// Hent alle spil med deres oplysninger.
export async function getAllGames(req, res) {
  try {
    const games = await gamesRepository.getAllGames();
    res.status(200).json(games);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Hent ét spil ud fra spillets ID.
export async function getGameById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const game = await gamesRepository.getGameById(id);
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }
    res.status(200).json(game);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Hent billederne til det valgte spil.
export async function getGameImages(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const images = await gamesRepository.getGameImages(gameId);
    res.status(200).json(images);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Hent udviklerne til det valgte spil.
export async function getGameDevelopers(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const developers = await gamesRepository.getGameDevelopers(gameId);
    res.status(200).json(developers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Hent udgiverne til det valgte spil.
export async function getGamePublishers(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const publishers = await gamesRepository.getGamePublishers(gameId);
    res.status(200).json(publishers);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Opret et nyt spil.
export async function createGame(req, res) {
  try {
    const { title, description, release_date: releaseDate, age_rating_id: ageRatingId } = req.body || {};

    if (typeof title !== "string" || title.trim() === "" || title.trim().length > 150) {
      return res.status(400).json({ message: "Invalid title" });
    }
    if (description != null && typeof description !== "string") {
      return res.status(400).json({ message: "Invalid description" });
    }
    if (!validDate(releaseDate)) {
      return res.status(400).json({ message: "Invalid release date" });
    }
    if (ageRatingId != null && !validId(ageRatingId)) {
      return res.status(400).json({ message: "Invalid age rating" });
    }

    let ratingId = null;
    if (ageRatingId != null) {
      ratingId = Number(ageRatingId);
    }
    const game = await gamesRepository.createGame(
      title.trim(), description, releaseDate, ratingId
    );
    res.status(201).json(game);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Opdater oplysningerne om spillet.
export async function updateGame(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const { title, description, release_date: releaseDate, age_rating_id: ageRatingId } = req.body || {};

    if (typeof title !== "string" || title.trim() === "" || title.trim().length > 150) {
      return res.status(400).json({ message: "Invalid title" });
    }
    if (description != null && typeof description !== "string") {
      return res.status(400).json({ message: "Invalid description" });
    }
    if (!validDate(releaseDate)) {
      return res.status(400).json({ message: "Invalid release date" });
    }
    if (ageRatingId != null && !validId(ageRatingId)) {
      return res.status(400).json({ message: "Invalid age rating" });
    }

    let ratingId = null;
    if (ageRatingId != null) {
      ratingId = Number(ageRatingId);
    }
    const game = await gamesRepository.updateGame(
      id, title.trim(), description, releaseDate, ratingId
    );
    if (!game) {
      return res.status(404).json({ message: "Game not found" });
    }
    res.status(200).json(game);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Slet det valgte spil, hvis det kan slettes.
export async function deleteGame(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const deleted = await gamesRepository.deleteGame(id);
    if (!deleted) {
      return res.status(404).json({ message: "Game not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Tilføj en genre til et spil.
export async function addGameGenre(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const genreId = req.body?.genre_id;
    if (!validId(genreId)) {
      return res.status(400).json({ message: "Invalid genre ID" });
    }

    const row = await gamesRepository.addGameGenre(gameId, Number(genreId));
    res.status(201).json(row);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Fjern forbindelsen mellem spillet og genren.
export async function removeGameGenre(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const genreId = Number(req.params.genreId);
    if (!validId(genreId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const deleted = await gamesRepository.removeGameGenre(gameId, genreId);
    if (!deleted) {
      return res.status(404).json({ message: "Game genre not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Tilknyt en udvikler til et spil.
export async function addGameDeveloper(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const developerId = req.body?.developer_id;
    if (!validId(developerId)) {
      return res.status(400).json({ message: "Invalid developer ID" });
    }

    const row = await gamesRepository.addGameDeveloper(gameId, Number(developerId));
    res.status(201).json(row);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Fjern forbindelsen mellem spillet og udvikleren.
export async function removeGameDeveloper(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const developerId = Number(req.params.developerId);
    if (!validId(developerId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const deleted = await gamesRepository.removeGameDeveloper(gameId, developerId);
    if (!deleted) {
      return res.status(404).json({ message: "Game developer not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Tilknyt en udgiver til et spil.
export async function addGamePublisher(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const publisherId = req.body?.publisher_id;
    if (!validId(publisherId)) {
      return res.status(400).json({ message: "Invalid publisher ID" });
    }

    const row = await gamesRepository.addGamePublisher(gameId, Number(publisherId));
    res.status(201).json(row);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Fjern forbindelsen mellem spillet og udgiveren.
export async function removeGamePublisher(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const publisherId = Number(req.params.publisherId);
    if (!validId(publisherId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const deleted = await gamesRepository.removeGamePublisher(gameId, publisherId);
    if (!deleted) {
      return res.status(404).json({ message: "Game publisher not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Tilføj et billede til spillet.
export async function addGameImage(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const { image_path: imagePath, alt_text: altText, display_order: displayOrder, is_cover: isCover = false } = req.body || {};

    if (typeof imagePath !== "string" || imagePath.trim() === "") {
      return res.status(400).json({ message: "Invalid image path" });
    }
    if (typeof altText !== "string" || altText.trim() === "" || altText.trim().length > 255) {
      return res.status(400).json({ message: "Invalid alt text" });
    }
    const order = Number(displayOrder);
    if ((typeof displayOrder !== "number" && typeof displayOrder !== "string") || String(displayOrder).trim() === "" || !Number.isInteger(order) || order < 0 || order > 2147483647) {
      return res.status(400).json({ message: "Invalid display order" });
    }
    if (typeof isCover !== "boolean") {
      return res.status(400).json({ message: "Invalid cover value" });
    }
    const image = await gamesRepository.addGameImage(
      gameId, imagePath.trim(), altText.trim(), order, isCover
    );
    if (!image) {
      return res.status(404).json({ message: "Game not found" });
    }
    res.status(201).json(image);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Fjern det valgte billede fra spillet.
export async function removeGameImage(req, res) {
  try {
    const gameId = Number(req.params.id);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const imageId = Number(req.params.imageId);
    if (!validId(imageId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const deleted = await gamesRepository.removeGameImage(gameId, imageId);
    if (!deleted) {
      return res.status(404).json({ message: "Game image not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}
