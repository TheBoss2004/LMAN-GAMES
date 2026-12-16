// Ruter for produkter (tabeller: game_products, rental_rates, inventory).
import express from "express";
import * as productsController from "../controllers/products.controller.js";

export const productsRouter = express.Router();

productsRouter.get("/", productsController.getAllProducts);
productsRouter.get("/game/:gameId", productsController.getProductsByGameId);

// GET / -> getAllProducts
// GET /:id -> getProductById
// POST / -> createProduct
// PUT /:id -> updateProduct
// DELETE /:id -> deleteProduct
// GET /:id/rental-rates -> getRentalRates
// POST /:id/rental-rates -> createRentalRate
// PUT /:id/rental-rates/:rateId -> updateRentalRate
