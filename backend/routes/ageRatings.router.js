// Ruter for aldersmærkninger (tabel: age_ratings).
import express from "express";
import * as ageRatingsController from "../controllers/ageRatings.controller.js";

export const ageRatingsRouter = express.Router();

// GET / -> getAllAgeRatings
// GET /:id -> getAgeRatingById
// POST / -> createAgeRating
// PUT /:id -> updateAgeRating
// DELETE /:id -> deleteAgeRating
