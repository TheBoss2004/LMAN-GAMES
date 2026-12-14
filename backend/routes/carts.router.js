// Ruter for indkøbskurve (tabeller: carts, cart_items).
import express from "express";
import * as cartsController from "../controllers/carts.controller.js";

export const cartsRouter = express.Router();

// GET /:customerId -> getCart
// POST /:customerId/items -> addCartItem
// PUT /:customerId/items/:itemId -> updateCartItem
// DELETE /:customerId/items/:itemId -> removeCartItem
