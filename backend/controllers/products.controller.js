// Controllere for produkter; bruger game_products, rental_rates, inventory.
import * as productsRepository from "../repositories/products.repository.js";
import { integer, requiredText, price, duration, sendError, notFound } from "../utils/catalogueValidation.js";
// getAllProducts - hent produkter
export async function getAllProducts(req, res) {
  try {
    const products = await productsRepository.getAllProducts();
    res.status(200).json(products);
  } catch (error) {
    sendError(res, error);
  }
}

// getProductById - hent produkt efter id
export async function getProductsByGameId(req, res) {
  try {
    const gameId = integer(req.params.gameId, "game_id");
    const products = await productsRepository.getProductsByGameId(gameId);

    res.status(200).json(products);
  } catch (error) {
    sendError(res, error);
  }
}

function productData(body = {}) {
  return {
    game_id: integer(body.game_id, "game_id"),
    platform_id: integer(body.platform_id, "platform_id"),
    sku: requiredText(body.sku, "sku", 50),
    edition: requiredText(body.edition, "edition", 80),
    price: price(body.price)
  };
}

export async function getProductById(req, res) {
  try {
    const product = await productsRepository.getProductById(integer(req.params.id, "product_id"));
    if (!product) return notFound(res, "Product not found");
    res.status(200).json(product);
  } catch (error) {
    sendError(res, error);
  }
}

export async function createProduct(req, res) {
  try {
    const product = await productsRepository.createProduct(productData(req.body));
    res.status(201).json(product);
  } catch (error) {
    sendError(res, error);
  }
}

export async function updateProduct(req, res) {
  try {
    const product = await productsRepository.updateProduct(integer(req.params.id, "product_id"), productData(req.body));
    if (!product) return notFound(res, "Product not found");
    res.status(200).json(product);
  } catch (error) {
    sendError(res, error);
  }
}

export async function deleteProduct(req, res) {
  try {
    const deleted = await productsRepository.deleteProduct(integer(req.params.id, "product_id"));
    if (!deleted) return notFound(res, "Product not found");
    res.status(204).send();
  } catch (error) {
    sendError(res, error);
  }
}

export async function getRentalRates(req, res) {
  try {
    const id = integer(req.params.id, "product_id");
    const product = await productsRepository.getProductById(id);
    if (!product) return notFound(res, "Product not found");
    res.status(200).json(await productsRepository.getRentalRates(id));
  } catch (error) {
    sendError(res, error);
  }
}

export async function createRentalRate(req, res) {
  try {
    const rate = await productsRepository.createRentalRate(
      integer(req.params.id, "product_id"), duration(req.body?.duration_days), price(req.body?.price));
    res.status(201).json(rate);
  } catch (error) {
    sendError(res, error);
  }
}

export async function updateRentalRate(req, res) {
  try {
    const rate = await productsRepository.updateRentalRate(
      integer(req.params.id, "product_id"), integer(req.params.rateId, "rate_id"), price(req.body?.price));
    if (!rate) return notFound(res, "Rental rate not found");
    res.status(200).json(rate);
  } catch (error) {
    sendError(res, error);
  }
}
