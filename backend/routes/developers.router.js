// Ruter for udviklere.
import express from "express";
import * as developersController from "../controllers/developers.controller.js";

export const developersRouter = express.Router();

developersRouter.get("/", developersController.getAllDevelopers);
developersRouter.get("/:id", developersController.getDeveloperById);
developersRouter.post("/", developersController.createDeveloper);
developersRouter.put("/:id", developersController.updateDeveloper);
developersRouter.delete("/:id", developersController.deleteDeveloper);
