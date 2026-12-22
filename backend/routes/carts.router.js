// Ruter for indkøbskurve.
import express from "express";
import * as cartsController from "../controllers/carts.controller.js";

export const cartsRouter = express.Router();

cartsRouter.get("/:customerId", cartsController.getCart);
cartsRouter.post("/:customerId/items", cartsController.addCartItem);
cartsRouter.put("/:customerId/items/:itemId", cartsController.updateCartItem);
cartsRouter.delete("/:customerId/items/:itemId", cartsController.removeCartItem);
