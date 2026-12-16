import db from "../db.js";
import * as productsRepository from "./products.repository.js";

export async function getAllGames() {
  const result = await db.query(`
    SELECT
      g.*,
      gi.image_path AS cover_image,
      ARRAY_AGG(DISTINCT p.name) AS platforms,
      ARRAY_AGG(DISTINCT ge.name) AS genres,
      ar.label AS age_rating
    FROM games g
    LEFT JOIN game_images gi
      ON g.game_id = gi.game_id
      AND gi.is_cover = true
    LEFT JOIN game_products gp
      ON g.game_id = gp.game_id
    LEFT JOIN platforms p
      ON gp.platform_id = p.platform_id
    LEFT JOIN game_genres gg
      ON g.game_id = gg.game_id
    LEFT JOIN genres ge
      ON gg.genre_id = ge.genre_id
    LEFT JOIN age_ratings ar
      ON g.age_rating_id = ar.age_rating_id
    GROUP BY g.game_id, gi.image_path, ar.label
    ORDER BY g.title ASC
  `);

  return result.rows;
}

export async function getGameById(id) {
  const result = await db.query(`
    SELECT *
    FROM games
    WHERE game_id = $1
  `, [id]);

  return result.rows[0];
}

export async function getGameImages(gameId) {
  const result = await db.query(`
    SELECT *
    FROM game_images
    WHERE game_id = $1
    ORDER BY display_order ASC
  `, [gameId]);

  return result.rows;
}

export async function getGameDevelopers(gameId) {
  const result = await db.query(`
    SELECT d.developer_id, d.name
    FROM developers d
    JOIN game_developers gd
      ON d.developer_id = gd.developer_id
    WHERE gd.game_id = $1
  `, [gameId]);

  return result.rows;
}

export async function getGamePublishers(gameId) {
  const result = await db.query(`
    SELECT p.publisher_id, p.name
    FROM publishers p
    JOIN game_publishers gp
      ON p.publisher_id = gp.publisher_id
    WHERE gp.game_id = $1
  `, [gameId]);

  return result.rows;
}

export async function searchGames(search) {
  const games = await getAllGames();

  return games.filter(game =>
    game.title.toLowerCase().includes(search.toLowerCase())
  );
}

export async function filterGamesByPlatform(platform) {
  const games = await getAllGames();

  return games.filter(game =>
    game.platforms.includes(platform)
  );
}

export async function filterGamesByGenre(genre) {
  const games = await getAllGames();

  return games.filter(game =>
    game.genres.includes(genre)
  );
}

export async function sortGamesByName(order) {
  const games = await getAllGames();

  if (order === "desc") {
    return games.sort((a, b) =>
      b.title.localeCompare(a.title)
    );
  }

  return games.sort((a, b) =>
    a.title.localeCompare(b.title)
  );
}

export async function filterGames(filters) {
  let games = await getAllGames();
  let products = await productsRepository.getAllProducts();

  // Filter by genre
  if (filters.genres.length > 0) {
    games = games.filter(game =>
      game.genres.some(genre => filters.genres.includes(genre))
    );
  }

  // Filter by platform
  if (filters.platforms.length > 0) {
    products = products.filter(product =>
      filters.platforms.includes(product.platform)
    );
  }

  // Select purchase or rental price
  if (filters.mode === "rent") {
    products = products.filter(product =>
      Number(product.available_rentals) > 0 &&
      product.rental_price_7 !== null
    );

    products = products.map(product => ({
      ...product,
      display_price: Number(product.rental_price_7)
    }));
  } else {
    products = products.filter(product =>
      Number(product.purchase_stock) > 0
    );

    products = products.map(product => ({
      ...product,
      display_price: Number(product.purchase_price)
    }));
  }

  // Filter by price
  products = products.filter(product =>
    product.display_price >= filters.minPrice &&
    product.display_price <= filters.maxPrice
  );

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

  // Sorting
  if (filters.sort === "name-asc") {
    games.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (filters.sort === "name-desc") {
    games.sort((a, b) => b.title.localeCompare(a.title));
  }

  if (filters.sort === "price-asc") {
    games.sort((a, b) => a.display_price - b.display_price);
  }

  if (filters.sort === "price-desc") {
    games.sort((a, b) => b.display_price - a.display_price);
  }

  return games;
}