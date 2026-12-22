// Ruter for produkter (tabeller: game_products, rental_rates, inventory).
import express from "express";
import * as productsController from "../controllers/products.controller.js";

export const productsRouter = express.Router();

productsRouter.get("/", productsController.getAllProducts);
productsRouter.get("/game/:gameId", productsController.getProductsByGameId);
productsRouter.get("/:id/rental-rates", productsController.getRentalRates);
productsRouter.get("/:id", productsController.getProductById);
productsRouter.post("/", productsController.createProduct);
productsRouter.put("/:id", productsController.updateProduct);
productsRouter.delete("/:id", productsController.deleteProduct);
productsRouter.post("/:id/rental-rates", productsController.createRentalRate);
productsRouter.put("/:id/rental-rates/:rateId", productsController.updateRentalRate);
