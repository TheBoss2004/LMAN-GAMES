import express from "express";
import * as gamesController from "../controllers/games.controller.js";

export const gamesRouter = express.Router();

gamesRouter.get("/", gamesController.getAllGames);
gamesRouter.get("/:id", gamesController.getGameById);
gamesRouter.get("/:id/images", gamesController.getGameImages);
gamesRouter.get("/:id/developers", gamesController.getGameDevelopers);
gamesRouter.get("/:id/publishers", gamesController.getGamePublishers);
gamesRouter.get("/search/:search", gamesController.searchGames);
gamesRouter.get("/platform/:platform", gamesController.filterGamesByPlatform);
gamesRouter.get("/genre/:genre", gamesController.filterGamesByGenre);
gamesRouter.get("/sort/name/:order", gamesController.sortGamesByName);