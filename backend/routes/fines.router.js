// Ruter for bøder (tabel: fines).
import express from "express";
import * as finesController from "../controllers/fines.controller.js";

export const finesRouter = express.Router();

// GET / -> getAllFines
// GET /customer/:customerId -> getFinesByCustomer
// PUT /:id/pay -> payFine
