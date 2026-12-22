import { getAllGames } from "./gamesRepository.js";
import { getAllProducts } from "./products.repository.js";

export async function searchGames(search) {
  const games = await getAllGames();

  return games.filter(game =>
    game.title.toLowerCase().includes(search.toLowerCase())
  );
}

export async function filterGamesByPlatform(platform) {
  const games = await getAllGames();

  return games.filter(game =>
    (game.platforms ?? []).includes(platform)
  );
}

export async function filterGamesByGenre(genre) {
  const games = await getAllGames();

  return games.filter(game =>
    (game.genres ?? []).includes(genre)
  );
}

function sortByName(games, order) {
  const direction = order === "desc" ? -1 : 1;
  return games.sort((a, b) => direction * a.title.localeCompare(b.title));
}

export async function sortGamesByName(order) {
  return sortByName(await getAllGames(), order);
}

function rentalPriceField(days) {
  if (Number(days) === 14) return "rental_price_14";
  if (Number(days) === 28) return "rental_price_28";
  return "rental_price_7";
}

function filterByPrice(products, field, minPrice, maxPrice) {
  return products.filter(product => {
    if (product[field] === null || product[field] === undefined) return false;
    const price = Number(product[field]);
    return Number.isFinite(price) && price >= minPrice && price <= maxPrice;
  });
}

function sortByPrice(items, field, order) {
  const direction = order === "desc" ? -1 : 1;
  return items.sort((a, b) => direction * (Number(a[field]) - Number(b[field])));
}

async function getRentalProducts(field) {
  const products = await getAllProducts();
  return products.filter(product => product[field] !== null && product[field] !== undefined);
}

export async function filterProductsByPrice(minPrice, maxPrice) {
  const products = await getAllProducts();
  return filterByPrice(products, "purchase_price", minPrice, maxPrice);
}

export async function filterProductsByRentalPrice(minPrice, maxPrice, rentalDays) {
  const field = rentalPriceField(rentalDays);
  const products = await getRentalProducts(field);
  return filterByPrice(products, field, minPrice, maxPrice);
}

export async function sortProductsByPrice(order) {
  return sortByPrice(filterByPrice(await getAllProducts(), "purchase_price", 0, Infinity), "purchase_price", order);
}

export async function sortProductsByRentalPrice(order, rentalDays) {
  const field = rentalPriceField(rentalDays);
  return sortByPrice(await getRentalProducts(field), field, order);
}

export async function filterGames(filters) {
  let games = await getAllGames();
  const renting = filters.mode === "rent";
  const field = renting ? rentalPriceField(filters.rentalDays) : "purchase_price";
  let products = renting ? await getRentalProducts(field) : await getAllProducts();

  if (filters.search) {
    games = games.filter(game => game.title.toLowerCase().includes(filters.search.toLowerCase()));
  }

  // Filter by genre
  if (filters.genres.length > 0) {
    games = games.filter(game =>
      (game.genres ?? []).some(genre => filters.genres.includes(genre))
    );
  }

  // Filter by platform
  if (filters.platforms.length > 0) {
    products = products.filter(product =>
      filters.platforms.includes(product.platform)
    );
  }

  products = filterByPrice(products, field, filters.minPrice, filters.maxPrice);
  products = products.map(product => ({
    ...product,
    display_price: Number(product[field])
  }));

  // Connect matching products to games
  games = games.map(game => ({
    ...game,
    products: products.filter(product =>
      product.game_id === game.game_id
    )
  }));

  // Remove games without matching products
  games = games.filter(game => game.products.length > 0);

  // Find the lowest matching price for each game
  games = games.map(game => ({
    ...game,
    display_price: Math.min(
      ...game.products.map(product => product.display_price)
    )
  }));

  if (filters.sort === "name-asc") return sortByName(games, "asc");
  if (filters.sort === "name-desc") return sortByName(games, "desc");
  if (filters.sort === "price-asc") return sortByPrice(games, "display_price", "asc");
  if (filters.sort === "price-desc") return sortByPrice(games, "display_price", "desc");

  return games;
}
