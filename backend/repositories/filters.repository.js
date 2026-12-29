import { getAllGames } from "./gamesRepository.js";
import { getAllProducts } from "./products.repository.js";

// Søg efter spil ved hjælp af titlen.
export async function searchGames(search) {
  const games = await getAllGames();

  return games.filter(game =>
    game.title.toLowerCase().includes(search.toLowerCase())
  );
}

// Vis kun spil på den valgte platform.
export async function filterGamesByPlatform(platform) {
  const games = await getAllGames();

  return games.filter(game =>
    (game.platforms ?? []).includes(platform)
  );
}

// Vis kun spil med den valgte genre.
export async function filterGamesByGenre(genre) {
  const games = await getAllGames();

  return games.filter(game =>
    (game.genres ?? []).includes(genre)
  );
}

// Vælg stigende eller faldende sortering efter titel.
function sortByName(games, order) {
  let direction = 1;
  if (order === "desc") {
    direction = -1;
  }
  return games.sort((a, b) => direction * a.title.localeCompare(b.title));
}

// Sorter spillene efter titel.
export async function sortGamesByName(order) {
  return sortByName(await getAllGames(), order);
}

// Find prisfeltet for den valgte lejeperiode.
function rentalPriceField(days) {
  if (Number(days) === 14) return "rental_price_14";
  if (Number(days) === 28) return "rental_price_28";
  return "rental_price_7";
}

// Behold kun produkter med en pris inden for intervallet.
function filterByPrice(products, field, minPrice, maxPrice) {
  return products.filter(product => {
    if (product[field] === null || product[field] === undefined) return false;
    const price = Number(product[field]);
    return Number.isFinite(price) && price >= minPrice && price <= maxPrice;
  });
}

// Sorter produkterne efter det valgte prisfelt.
function sortByPrice(items, field, order) {
  let direction = 1;
  if (order === "desc") {
    direction = -1;
  }
  return items.sort((a, b) => direction * (Number(a[field]) - Number(b[field])));
}

// Find produkter, der har en pris for lejeperioden.
async function getRentalProducts(field) {
  const products = await getAllProducts();
  return products.filter(product => product[field] !== null && product[field] !== undefined);
}

// Filtrer produkter efter købspris.
export async function filterProductsByPrice(minPrice, maxPrice) {
  const products = await getAllProducts();
  return filterByPrice(products, "purchase_price", minPrice, maxPrice);
}

// Filtrer produkter efter lejepris og periode.
export async function filterProductsByRentalPrice(minPrice, maxPrice, rentalDays) {
  const field = rentalPriceField(rentalDays);
  const products = await getRentalProducts(field);
  return filterByPrice(products, field, minPrice, maxPrice);
}

// Sorter produkterne efter købspris.
export async function sortProductsByPrice(order) {
  const products = await getAllProducts();
  const pricedProducts = filterByPrice(products, "purchase_price", 0, Infinity);
  return sortByPrice(pricedProducts, "purchase_price", order);
}

// Sorter produkterne efter lejepris.
export async function sortProductsByRentalPrice(order, rentalDays) {
  const field = rentalPriceField(rentalDays);
  return sortByPrice(await getRentalProducts(field), field, order);
}

// Kombiner søgning, filtre og sortering.
export async function filterGames(search, genres, platforms, mode, rentalDays, minPrice, maxPrice, sort) {
  let games = await getAllGames();
  let products = await getAllProducts();
  let field = "purchase_price";

  if (mode === "rent") {
    field = rentalPriceField(rentalDays);
  }

  if (search) {
    games = games.filter(game => game.title.toLowerCase().includes(search.toLowerCase()));
  }

  // Filter by genre
  if (genres.length > 0) {
    games = games.filter(game =>
      (game.genres ?? []).some(genre => genres.includes(genre))
    );
  }

  // Filter by platform
  if (platforms.length > 0) {
    products = products.filter(product =>
      platforms.includes(product.platform)
    );
  }

  products = filterByPrice(products, field, minPrice, maxPrice);
  // Add the selected purchase or rental price to each product.
  for (const product of products) {
    product.display_price = Number(product[field]);
  }

  // Connect matching products to each game.
  for (const game of games) {
    game.products = products.filter(product => product.game_id === game.game_id);
  }

  // Remove games without matching products.
  games = games.filter(game => game.products.length > 0);

  // Find the lowest matching price for each game.
  for (const game of games) {
    let lowestPrice = game.products[0].display_price;
    for (const product of game.products) {
      if (product.display_price < lowestPrice) {
        lowestPrice = product.display_price;
      }
    }
    game.display_price = lowestPrice;
  }

  if (sort === "name-asc") return sortByName(games, "asc");
  if (sort === "name-desc") return sortByName(games, "desc");
  if (sort === "price-asc") return sortByPrice(games, "display_price", "asc");
  if (sort === "price-desc") return sortByPrice(games, "display_price", "desc");

  return games;
}
