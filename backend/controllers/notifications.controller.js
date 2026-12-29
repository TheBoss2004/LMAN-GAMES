import * as notificationsRepository from "../repositories/notifications.repository.js";
import * as customersRepository from "../repositories/customers.repository.js";
import * as rentalsRepository from "../repositories/rentals.repository.js";
import * as finesRepository from "../repositories/fines.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Hent kundens beskeder.
export async function getNotificationsByCustomer(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid customer ID" });
    }
    const notifications = await notificationsRepository.getNotificationsByCustomer(customerId);
    res.status(200).json(notifications);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opret kun én besked for hver bøde eller udlejningsfrist.
async function addNotification(customerId, title, message, eventKey) {
  const notification = await notificationsRepository.getNotificationByEvent(eventKey);
  if (!notification) {
    try {
      await notificationsRepository.createNotification(customerId, title, message, eventKey);
    } catch (error) {
      // To samtidige kald må ikke oprette samme besked.
      if (error.code !== "23505") {
        throw error;
      }
    }
  }
}

// Kaldes, når kunden åbner sine beskeder.
export async function refreshNotifications(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid customer ID" });
    }
    const customer = await customersRepository.getCustomerById(customerId);
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    const rentals = await rentalsRepository.getRentalsByCustomer(customerId);
    const now = new Date();
    const day = 24 * 60 * 60 * 1000;

    for (const rental of rentals) {
      if (rental.status === "Active") {
        const dueDate = new Date(rental.due_date);
        const daysLeft = (dueDate - now) / day;
        const rentalKey = rental.rental_item_id + "-" + dueDate.toISOString();

        if (daysLeft < 0) {
          await addNotification(customerId, "Rental overdue",
            rental.title + " is overdue.", "overdue-" + rentalKey);
        } else if (daysLeft <= 3) {
          await addNotification(customerId, "Rental due soon",
            rental.title + " is due within 3 days.", "soon-" + rentalKey);
        }
      }
    }

    const fines = await finesRepository.getFinesByCustomer(customerId);
    for (const fine of fines) {
      await addNotification(customerId, "Fine issued",
        "You have received a fine of " + fine.amount + " kr.", "fine-" + fine.fine_id);
    }

    const notifications = await notificationsRepository.getNotificationsByCustomer(customerId);
    res.status(200).json(notifications);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Markér beskeden som læst.
export async function markNotificationRead(req, res) {
  try {
    const notificationId = Number(req.params.id);
    if (!validId(notificationId)) {
      return res.status(400).json({ error: "Invalid notification ID" });
    }
    const notification = await notificationsRepository.markNotificationRead(notificationId);
    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }
    res.status(200).json(notification);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
