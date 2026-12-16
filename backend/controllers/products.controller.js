// Controllere for produkter; bruger game_products, rental_rates, inventory.
import * as productsRepository from "../repositories/products.repository.js";
// getAllProducts - hent produkter
export async function getAllProducts(req, res) {
  try {
    const products = await productsRepository.getAllProducts();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// getProductById - hent produkt efter id
export async function getProductsByGameId(req, res) {
  try {
    const gameId = req.params.gameId;
    const products = await productsRepository.getProductsByGameId(gameId);

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function filterProductsByPrice(req, res) {
  try {
    const minPrice = Number(req.params.minPrice);
    const maxPrice = Number(req.params.maxPrice);

    const products = await productsRepository.filterProductsByPrice(
      minPrice, maxPrice
    );

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function filterProductsByRentalPrice(req, res) {
  try {
    const minPrice = Number(req.params.minPrice);
    const maxPrice = Number(req.params.maxPrice);

    if (isNaN(minPrice) || isNaN(maxPrice) ||
        minPrice < 0 || minPrice > maxPrice) {
      return res.status(400).json({ message: "Invalid price range" });
    }

    const products = await productsRepository.filterProductsByRentalPrice(
      minPrice, maxPrice
    );

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function sortProductsByPrice(req, res) {
  try {
    const order = req.params.order;
    const products = await productsRepository.sortProductsByPrice(order);

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function sortProductsByRentalPrice(req, res) {
  try {
    const order = req.params.order;
    const products = await productsRepository.sortProductsByRentalPrice(order);

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
// createProduct - opret produkt og lagerrække
// updateProduct - ret produkt
// deleteProduct - slet produkt (ingen ON DELETE CASCADE)
// getRentalRates - hent lejepriser
// createRentalRate - opret lejepris for 7, 14 eller 28 dage
// updateRentalRate - ret lejepris
