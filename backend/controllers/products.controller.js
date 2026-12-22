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

// createProduct - opret produkt og lagerrække
// updateProduct - ret produkt
// deleteProduct - slet produkt (ingen ON DELETE CASCADE)
// getRentalRates - hent lejepriser
// createRentalRate - opret lejepris for 7, 14 eller 28 dage
// updateRentalRate - ret lejepris
