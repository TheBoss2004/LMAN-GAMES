import express from "express";
import * as gamesController from "../controllers/games.controller.js";

export const gamesRouter = express.Router();

gamesRouter.get("/", gamesController.getAllGames);
gamesRouter.get("/:id", gamesController.getGameById);