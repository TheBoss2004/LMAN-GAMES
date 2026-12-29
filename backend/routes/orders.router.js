// Ruter for ordrer og checkout.
import express from "express";
import * as ordersController from "../controllers/orders.controller.js";

export const ordersRouter = express.Router();

// Henter alle ordrer
ordersRouter.get("/", ordersController.getAllOrders);
// Henter alle ordrer for en kunde
ordersRouter.get("/customer/:customerId", ordersController.getOrdersByCustomer);
// Henter en ordre med det der er købt og lejet
ordersRouter.get("/:id", ordersController.getOrderById);
// Laver kurven om til en ordre
ordersRouter.post("/", ordersController.checkout);
