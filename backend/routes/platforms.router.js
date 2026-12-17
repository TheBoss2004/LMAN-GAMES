// Ruter for platforme (tabellen platforms).
import express from "express";
import * as platformsController from "../controllers/platforms.controller.js";

export const platformsRouter = express.Router();

// GET / -> getAllPlatforms
// GET /:id -> getPlatformById
// POST / -> createPlatform
// PUT /:id -> updatePlatform
// DELETE /:id -> deletePlatform

platformsRouter.get("/", platformsController.getAllPlatforms);
platformsRouter.get("/:id", platformsController.getPlatformById);
platformsRouter.post("/", platformsController.createPlatform);
platformsRouter.put("/:id", platformsController.updatePlatform);
platformsRouter.delete("/:id", platformsController.deletePlatform);
