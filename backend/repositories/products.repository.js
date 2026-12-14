// Databaseadgang for produkter; bruger game_products, rental_rates, inventory.
import db from "../db.js";

// getAllProducts - hent produkter fra game_products
// getProductById - find produkt i game_products
// createProduct - opret produkt og lagerrække i inventory
// updateProduct - ret række i game_products
// deleteProduct - slet produkt uden ON DELETE CASCADE
// getRentalRates - hent rækker fra rental_rates
// createRentalRate - opret lejepris i rental_rates
// updateRentalRate - ret lejepris i rental_rates
// Lejeperioder er 7, 14 eller 28 dage.
