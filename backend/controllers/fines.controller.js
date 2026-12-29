import * as finesRepository from "../repositories/fines.repository.js";
import { validId, validPrice } from "../utils/catalogueValidation.js";

// Hent alle bøder.
export async function getAllFines(req, res) {
  try {
    const fines = await finesRepository.getAllFines();
    res.status(200).json(fines);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Hent bøder for den valgte kunde.
export async function getFinesByCustomer(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid customer ID" });
    }
    const fines = await finesRepository.getFinesByCustomer(customerId);
    res.status(200).json(fines);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Admin vælger selv beløbet. Antal forsinkede dage gemmes separat.
export async function createFine(req, res) {
  try {
    const itemId = req.body?.rental_item_id;
    const amount = req.body?.amount;

    if (!validId(itemId) || !validPrice(amount) || Number(amount) <= 0) {
      return res.status(400).json({ error: "Invalid rental item ID or amount" });
    }

    const rental = await finesRepository.getRentalForFine(itemId);
    if (!rental) {
      return res.status(404).json({ error: "Rental item not found" });
    }

    let endDate = rental.current_time;
    if (rental.returned_at) {
      endDate = rental.returned_at;
    }

    const daysOverdue = Math.ceil((endDate - rental.due_date) / 86400000);
    if (daysOverdue <= 0) {
      return res.status(400).json({ error: "Rental is not overdue" });
    }

    const fine = await finesRepository.createFine(itemId, daysOverdue, amount);
    res.status(201).json(fine);
  } catch (error) {
    console.log(error);
    if (error.code === "23505") {
      return res.status(409).json({ error: "Fine already exists" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
}

// Markér den valgte bøde som betalt.
export async function payFine(req, res) {
  try {
    const fineId = Number(req.params.id);
    if (!validId(fineId)) {
      return res.status(400).json({ error: "Invalid fine ID" });
    }
    const fine = await finesRepository.payFine(fineId);
    if (!fine) {
      return res.status(404).json({ error: "Unpaid fine not found" });
    }
    res.status(200).json(fine);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
