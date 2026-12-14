// Ruter for udgivere (tabellen publishers).
import express from "express";
import * as publishersController from "../controllers/publishers.controller.js";

export const publishersRouter = express.Router();

// GET / -> getAllPublishers
// GET /:id -> getPublisherById
// POST / -> createPublisher
// PUT /:id -> updatePublisher
// DELETE /:id -> deletePublisher
