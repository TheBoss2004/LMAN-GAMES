// Ruter for bøder.
import express from "express";
import * as finesController from "../controllers/fines.controller.js";

export const finesRouter = express.Router();

finesRouter.get("/", finesController.getAllFines);
finesRouter.get("/customer/:customerId", finesController.getFinesByCustomer);
finesRouter.post("/", finesController.createFine);
finesRouter.put("/:id/pay", finesController.payFine);
