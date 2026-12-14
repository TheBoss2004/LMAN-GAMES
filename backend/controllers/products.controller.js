// Controllere for produkter; bruger game_products, rental_rates, inventory.
import * as productsRepository from "../repositories/products.repository.js";

// getAllProducts - hent produkter
// getProductById - hent produkt efter id
// createProduct - opret produkt og lagerrække
// updateProduct - ret produkt
// deleteProduct - slet produkt (ingen ON DELETE CASCADE)
// getRentalRates - hent lejepriser
// createRentalRate - opret lejepris for 7, 14 eller 28 dage
// updateRentalRate - ret lejepris
