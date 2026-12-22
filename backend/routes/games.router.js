import express from "express";
import * as gamesController from "../controllers/games.controller.js";

export const gamesRouter = express.Router();

gamesRouter.get("/", gamesController.getAllGames);
gamesRouter.get("/:id", gamesController.getGameById);
gamesRouter.get("/:id/images", gamesController.getGameImages);
gamesRouter.get("/:id/developers", gamesController.getGameDevelopers);
gamesRouter.get("/:id/publishers", gamesController.getGamePublishers);

gamesRouter.post("/", gamesController.createGame);
gamesRouter.put("/:id", gamesController.updateGame);
gamesRouter.delete("/:id", gamesController.deleteGame);
gamesRouter.post("/:id/genres", gamesController.addGameGenre);
gamesRouter.delete("/:id/genres/:genreId", gamesController.removeGameGenre);
gamesRouter.post("/:id/developers", gamesController.addGameDeveloper);
gamesRouter.delete("/:id/developers/:developerId", gamesController.removeGameDeveloper);
gamesRouter.post("/:id/publishers", gamesController.addGamePublisher);
gamesRouter.delete("/:id/publishers/:publisherId", gamesController.removeGamePublisher);
gamesRouter.post("/:id/images", gamesController.addGameImage);
gamesRouter.delete("/:id/images/:imageId", gamesController.removeGameImage);
