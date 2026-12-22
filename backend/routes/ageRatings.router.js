// Ruter for aldersmærkninger.
import express from "express";
import * as ageRatingsController from "../controllers/ageRatings.controller.js";

export const ageRatingsRouter = express.Router();

ageRatingsRouter.get("/", ageRatingsController.getAllAgeRatings);
ageRatingsRouter.get("/:id", ageRatingsController.getAgeRatingById);
ageRatingsRouter.post("/", ageRatingsController.createAgeRating);
ageRatingsRouter.put("/:id", ageRatingsController.updateAgeRating);
ageRatingsRouter.delete("/:id", ageRatingsController.deleteAgeRating);
