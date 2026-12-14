// Ruter for udlejning (tabeller: rentals, rental_items, rental_extensions, game_copies, fines).
import express from "express";
import * as rentalsController from "../controllers/rentals.controller.js";

export const rentalsRouter = express.Router();

// GET / -> getAllRentals
// GET /overdue -> getOverdueRentals
// GET /customer/:customerId -> getRentalsByCustomer
// POST /items/:itemId/extend -> extendRental
// PUT /items/:itemId/return -> returnRental
