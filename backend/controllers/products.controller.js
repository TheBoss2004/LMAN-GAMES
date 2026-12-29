// Controllere for produkter.
import * as productsRepository from "../repositories/products.repository.js";
import { validId, validPrice } from "../utils/catalogueValidation.js";

// Hent alle produkter med priser og lager.
export async function getAllProducts(req, res) {
  try {
    const products = await productsRepository.getAllProducts();
    res.status(200).json(products);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Hent produkterne til et bestemt spil.
export async function getProductsByGameId(req, res) {
  try {
    const gameId = Number(req.params.gameId);
    if (!validId(gameId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const products = await productsRepository.getProductsByGameId(gameId);
    res.status(200).json(products);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Hent et produkt og dets priser og lager.
export async function getProductById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const product = await productsRepository.getProductById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(product);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Opret et nyt produkt.
export async function createProduct(req, res) {
  try {
    const { game_id, platform_id, sku, edition, price } = req.body || {};
    const gameId = Number(game_id);
    const platformId = Number(platform_id);

    if (!validId(game_id) || !validId(platform_id)) {
      return res.status(400).json({ message: "Invalid game or platform ID" });
    }
    if (typeof sku !== "string" || sku.trim() === "" || sku.trim().length > 50) {
      return res.status(400).json({ message: "Invalid SKU" });
    }
    if (typeof edition !== "string" || edition.trim() === "" || edition.trim().length > 80) {
      return res.status(400).json({ message: "Invalid edition" });
    }
    if (!validPrice(price)) {
      return res.status(400).json({ message: "Invalid price" });
    }
    const product = await productsRepository.createProduct(
      gameId, platformId, sku.trim(), edition.trim(), Number(price)
    );
    res.status(201).json(product);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Opdater produktets oplysninger.
export async function updateProduct(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const { game_id, platform_id, sku, edition, price } = req.body || {};
    const gameId = Number(game_id);
    const platformId = Number(platform_id);

    if (!validId(game_id) || !validId(platform_id)) {
      return res.status(400).json({ message: "Invalid game or platform ID" });
    }
    if (typeof sku !== "string" || sku.trim() === "" || sku.trim().length > 50) {
      return res.status(400).json({ message: "Invalid SKU" });
    }
    if (typeof edition !== "string" || edition.trim() === "" || edition.trim().length > 80) {
      return res.status(400).json({ message: "Invalid edition" });
    }
    if (!validPrice(price)) {
      return res.status(400).json({ message: "Invalid price" });
    }
    const product = await productsRepository.updateProduct(
      id, gameId, platformId, sku.trim(), edition.trim(), Number(price)
    );
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(product);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Slet produktet, hvis det ikke er i brug.
export async function deleteProduct(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const inUse = await productsRepository.isProductInUse(id);
    if (inUse) {
      return res.status(409).json({ message: "Product is still in use" });
    }

    const deleted = await productsRepository.deleteProduct(id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(204).send();
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Hent lejepriserne for et produkt.
export async function getRentalRates(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const product = await productsRepository.getProductById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    const rates = await productsRepository.getRentalRates(id);
    res.status(200).json(rates);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Opret en pris for en bestemt lejeperiode.
export async function createRentalRate(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const { duration_days, price } = req.body || {};
    const rentalDays = Number(duration_days);

    if (Array.isArray(duration_days) || ![7, 14, 28].includes(rentalDays)) {
      return res.status(400).json({ message: "Rental duration must be 7, 14 or 28 days" });
    }
    if (!validPrice(price)) {
      return res.status(400).json({ message: "Invalid price" });
    }
    const rate = await productsRepository.createRentalRate(id, rentalDays, Number(price));
    res.status(201).json(rate);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}

// Opdater lejeprisen for den valgte periode.
export async function updateRentalRate(req, res) {
  try {
    const id = Number(req.params.id);
    if (!validId(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const rateId = Number(req.params.rateId);
    if (!validId(rateId)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const { price } = req.body || {};
    if (!validPrice(price)) {
      return res.status(400).json({ message: "Invalid price" });
    }

    const rate = await productsRepository.updateRentalRate(id, rateId, Number(price));
    if (!rate) {
      return res.status(404).json({ message: "Rental rate not found" });
    }
    res.status(200).json(rate);
  } catch (error) {
    console.log(error);

    if (error.code === "23505") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "23503") {
      return res.status(409).json({ message: "Related record missing or still in use" });
    }
    if (["23502", "23514", "22P02", "22001", "22003", "22007", "22008"].includes(error.code)) {
      return res.status(400).json({ message: "Invalid data" });
    }

    res.status(500).json({ message: "Internal server error" });
  }
}
