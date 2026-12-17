// Ruter for genrer (tabellen genres).
import express from "express";
import * as genresController from "../controllers/genres.controller.js";

export const genresRouter = express.Router();

// GET / -> getAllGenres
// GET /:id -> getGenreById
// POST / -> createGenre
// PUT /:id -> updateGenre
// DELETE /:id -> deleteGenre

genresRouter.get("/", genresController.getAllGenres);
genresRouter.get("/:id", genresController.getGenreById);
genresRouter.post("/", genresController.createGenre);
genresRouter.put("/:id", genresController.updateGenre);
genresRouter.delete("/:id", genresController.deleteGenre);
