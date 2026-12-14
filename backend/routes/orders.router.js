// Ruter for ordrer (tabeller: orders, sales, sale_items, rentals, rental_items, inventory, game_copies, rental_rates, carts, cart_items).
import express from "express";
import * as ordersController from "../controllers/orders.controller.js";

export const ordersRouter = express.Router();

// GET / -> getAllOrders
// GET /customer/:customerId -> getOrdersByCustomer
// GET /:id -> getOrderById
// POST / -> checkout
