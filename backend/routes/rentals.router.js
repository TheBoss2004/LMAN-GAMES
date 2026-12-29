// Ruter for udlejninger.
import express from "express";
import * as rentalsController from "../controllers/rentals.controller.js";

export const rentalsRouter = express.Router();

rentalsRouter.get("/", rentalsController.getAllRentals);
rentalsRouter.get("/overdue", rentalsController.getOverdueRentals);
rentalsRouter.get("/customer/:customerId", rentalsController.getRentalsByCustomer);
rentalsRouter.post("/items/:itemId/extend", rentalsController.extendRental);
rentalsRouter.put("/items/:itemId/return", rentalsController.returnRental);
