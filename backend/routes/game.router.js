// Ruter for spil (tabeller: games, game_genres, game_developers, game_publishers, game_images).
import express from "express";
import * as gamesController from "../controllers/game.controller.js";

export const gamesRouter = express.Router();

// GET / -> getAllGames
// GET /:id -> getGameById
// POST / -> createGame
// PUT /:id -> updateGame
// DELETE /:id -> deleteGame
// POST /:id/genres -> addGameGenre
// DELETE /:id/genres/:genreId -> removeGameGenre
// POST /:id/developers -> addGameDeveloper
// DELETE /:id/developers/:developerId -> removeGameDeveloper
// POST /:id/publishers -> addGamePublisher
// DELETE /:id/publishers/:publisherId -> removeGamePublisher
// POST /:id/images -> addGameImage
// DELETE /:id/images/:imageId -> removeGameImage
