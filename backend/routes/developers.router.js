// Ruter for udviklere (tabellen developers).
import express from "express";
import * as developersController from "../controllers/developers.controller.js";

export const developersRouter = express.Router();

// GET / -> getAllDevelopers
// GET /:id -> getDeveloperById
// POST / -> createDeveloper
// PUT /:id -> updateDeveloper
// DELETE /:id -> deleteDeveloper
