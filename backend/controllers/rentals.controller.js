import * as rentalsRepository from "../repositories/rentals.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Hent alle udlejninger.
export async function getAllRentals(req, res) {
  try {
    const rentals = await rentalsRepository.getAllRentals();
    res.status(200).json(rentals);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Hent aktive udlejninger med overskredet frist.
export async function getOverdueRentals(req, res) {
  try {
    const rentals = await rentalsRepository.getOverdueRentals();
    res.status(200).json(rentals);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Hent kundens udlejningshistorik.
export async function getRentalsByCustomer(req, res) {
  try {
    const customerId = Number(req.params.customerId);
    if (!validId(customerId)) {
      return res.status(400).json({ error: "Invalid customer ID" });
    }
    const rentals = await rentalsRepository.getRentalsByCustomer(customerId);
    res.status(200).json(rentals);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Forlæng en aktiv udlejning.
export async function extendRental(req, res) {
  try {
    const itemId = Number(req.params.itemId);
    const extensionDays = req.body?.extension_days;
    if (!validId(itemId)) {
      return res.status(400).json({ error: "Invalid rental item ID" });
    }
    if (extensionDays !== 7 && extensionDays !== 14) {
      return res.status(400).json({ error: "Extension must be 7 or 14 days" });
    }

    const rental = await rentalsRepository.getRentalItem(itemId);
    if (!rental) {
      return res.status(404).json({ error: "Rental item not found" });
    }
    const extension = await rentalsRepository.extendRental(itemId, extensionDays);
    if (!extension) {
      return res.status(409).json({ error: "Rental cannot be extended" });
    }
    res.status(201).json(extension);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Registrer at spillet er afleveret.
export async function returnRental(req, res) {
  try {
    const itemId = Number(req.params.itemId);
    if (!validId(itemId)) {
      return res.status(400).json({ error: "Invalid rental item ID" });
    }
    const rental = await rentalsRepository.getRentalItem(itemId);
    if (!rental) {
      return res.status(404).json({ error: "Rental item not found" });
    }
    const returnedRental = await rentalsRepository.returnRental(itemId);
    if (!returnedRental) {
      return res.status(409).json({ error: "Rental has already been returned" });
    }
    res.status(200).json(returnedRental);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
