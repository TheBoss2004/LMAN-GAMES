import * as inventoryRepository from "../repositories/inventory.repository.js";
import { validId } from "../utils/catalogueValidation.js";

// Henter hele inventory.
export async function getAllInventory(req, res) {
  try {
    const inventory = await inventoryRepository.getAllInventory();
    res.status(200).json(inventory);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Henter de spil der er ved at løbe tør.
export async function getLowStock(req, res) {
  try {
    const inventory = await inventoryRepository.getLowStock();
    res.status(200).json(inventory);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opdaterer inventory for et product.
export async function updateStock(req, res) {
  try {
    // Tjekker at id'et i URL'en er et gyldigt tal.
    const productId = Number(req.params.productId);
    if (!validId(productId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    // Henter quantity og minimum_stock fra body.
    const { quantity, minimum_stock: minimumStock } = req.body || {};

    // quantity skal være et helt tal og må ikke være under 0.
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 2147483647) {
      return res.status(400).json({ error: "Invalid quantity" });
    }
    // Det samme gælder for minimum_stock.
    if (
      !Number.isInteger(minimumStock) ||
      minimumStock < 0 ||
      minimumStock > 2147483647
    ) {
      return res.status(400).json({ error: "Invalid minimum stock" });
    }

    const stock = await inventoryRepository.updateStock(
      productId,
      quantity,
      minimumStock,
    );

    // Hvis der ikke kommer en række tilbage, har produktet ingen inventory.
    if (!stock) {
      return res.status(404).json({ error: "Inventory not found" });
    }
    res.status(200).json(stock);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Henter alle kopier af et product.
export async function getCopies(req, res) {
  try {
    const productId = Number(req.params.productId);
    if (!validId(productId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    // Hvis produktet ikke har nogen kopier, får man en tom liste.
    const copies = await inventoryRepository.getCopies(productId);
    res.status(200).json(copies);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Opretter en ny kopi af et product.
export async function createCopy(req, res) {
  try {
    const productId = Number(req.params.productId);
    if (!validId(productId)) {
      return res.status(400).json({ error: "Invalid ID" });
    }

    // serial_number skal være tekst, må ikke være tomt og må højst være 80 tegn.
    const { serial_number: serialNumber } = req.body || {};
    if (
      typeof serialNumber !== "string" ||
      serialNumber.trim() === "" ||
      serialNumber.trim().length > 80
    ) {
      return res.status(400).json({ error: "Invalid serial number" });
    }

    const copy = await inventoryRepository.createCopy(
      productId,
      serialNumber.trim(),
    );
    res.status(201).json(copy);
  } catch (error) {
    // Fejlkode 23505 betyder at serial_number allerede findes.
    if (error.code === "23505") {
      return res.status(400).json({ error: "Serial number already exists" });
    }
    // Fejlkode 23503 betyder at produktet ikke findes.
    if (error.code === "23503") {
      return res.status(404).json({ error: "Product not found" });
    }
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
}
