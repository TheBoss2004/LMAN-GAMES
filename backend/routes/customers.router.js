// Ruter for kunder (tabel: customers).
import express from "express";
import * as customersController from "../controllers/customers.controller.js";

export const customersRouter = express.Router();

customersRouter.get("/", customersController.getAllCustomers);
customersRouter.get("/:id", customersController.getCustomerById);
customersRouter.post("/", customersController.createCustomer);
customersRouter.put("/:id", customersController.updateCustomer);
customersRouter.delete("/:id", customersController.deleteCustomer);