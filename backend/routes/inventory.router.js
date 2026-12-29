// Ruter for lager og spilkopier.
import express from "express";
import * as inventoryController from "../controllers/inventory.controller.js";

export const inventoryRouter = express.Router();

// Henter hele inventory.
inventoryRouter.get("/", inventoryController.getAllInventory);
// Henter de spil der er ved at løbe tør.
inventoryRouter.get("/low-stock", inventoryController.getLowStock);
// Opdaterer inventory for et product.
inventoryRouter.put("/:productId", inventoryController.updateStock);
// Henter alle kopier af et product.
inventoryRouter.get("/:productId/copies", inventoryController.getCopies);
// Opretter en ny kopi af et product.
inventoryRouter.post("/:productId/copies", inventoryController.createCopy);
