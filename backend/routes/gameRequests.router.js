// Ruter for spilønsker (tabeller: game_requests, notifications).
import express from "express";
import * as gameRequestsController from "../controllers/gameRequests.controller.js";

export const gameRequestsRouter = express.Router();

// GET / -> getAllGameRequests
// GET /customer/:customerId -> getGameRequestsByCustomer
// POST / -> createGameRequest
// PUT /:id/status -> updateGameRequestStatus
