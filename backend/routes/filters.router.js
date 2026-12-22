import express from "express";
import * as filtersController from "../controllers/filters.controller.js";

export const filtersRouter = express.Router();

filtersRouter.get("/games/filter", filtersController.filterGames);
filtersRouter.get("/games/search/:search", filtersController.searchGames);
filtersRouter.get("/games/platform/:platform", filtersController.filterGamesByPlatform);
filtersRouter.get("/games/genre/:genre", filtersController.filterGamesByGenre);
filtersRouter.get("/games/sort/name/:order", filtersController.sortGamesByName);

filtersRouter.get("/products/price/:minPrice/:maxPrice", filtersController.filterProductsByPrice);
filtersRouter.get("/products/rental-price/:minPrice/:maxPrice", filtersController.filterProductsByRentalPrice);
filtersRouter.get("/products/sort/price/:order", filtersController.sortProductsByPrice);
filtersRouter.get("/products/sort/rental-price/:order", filtersController.sortProductsByRentalPrice);
