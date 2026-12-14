// Ruter for kunder (tabel: customers).
import express from "express";
import * as customersController from "../controllers/customers.controller.js";

export const customersRouter = express.Router();

// GET / -> getAllCustomers
// GET /:id -> getCustomerById
// POST / -> createCustomer
// PUT /:id -> updateCustomer
// DELETE /:id -> deleteCustomer
