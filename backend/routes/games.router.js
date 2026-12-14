import express from "express";
import * as gameController from "../controllers/games.controller.js";

export const gameRouter = express.Router();

gameRouter.get("/", gameController.getAllGames);