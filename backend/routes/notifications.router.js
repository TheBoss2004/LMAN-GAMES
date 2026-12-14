// Ruter for beskeder (tabel: notifications).
import express from "express";
import * as notificationsController from "../controllers/notifications.controller.js";

export const notificationsRouter = express.Router();

// GET /customer/:customerId -> getNotificationsByCustomer
// PUT /:id/read -> markNotificationRead
