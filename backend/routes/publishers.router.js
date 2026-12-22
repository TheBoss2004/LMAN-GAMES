// Ruter for udgivere.
import express from "express";
import * as publishersController from "../controllers/publishers.controller.js";

export const publishersRouter = express.Router();

publishersRouter.get("/", publishersController.getAllPublishers);
publishersRouter.get("/:id", publishersController.getPublisherById);
publishersRouter.post("/", publishersController.createPublisher);
publishersRouter.put("/:id", publishersController.updatePublisher);
publishersRouter.delete("/:id", publishersController.deletePublisher);
