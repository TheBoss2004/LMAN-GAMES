// Ruter for lager (tabeller: inventory, game_copies).
import express from "express";
import * as inventoryController from "../controllers/inventory.controller.js";

export const inventoryRouter = express.Router();

// GET / -> getAllInventory
// GET /low-stock -> getLowStock
// PUT /:productId -> updateStock
// GET /:productId/copies -> getCopies
// POST /:productId/copies -> createCopy
