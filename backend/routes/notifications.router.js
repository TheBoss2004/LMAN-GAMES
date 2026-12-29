// Ruter for beskeder.
import express from "express";
import * as notificationsController from "../controllers/notifications.controller.js";

export const notificationsRouter = express.Router();

notificationsRouter.get("/customer/:customerId", notificationsController.getNotificationsByCustomer);
notificationsRouter.post("/customer/:customerId/refresh", notificationsController.refreshNotifications);
notificationsRouter.put("/:id/read", notificationsController.markNotificationRead);
