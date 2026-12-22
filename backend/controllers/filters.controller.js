import * as filtersRepository from "../repositories/filters.repository.js";

export async function searchGames(req, res) {
  try {
    const search = req.params.search;
    const games = await filtersRepository.searchGames(search);

    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function filterGamesByPlatform(req, res) {
  try {
    const platform = req.params.platform;
    const games = await filtersRepository.filterGamesByPlatform(platform);

    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function filterGamesByGenre(req, res) {
  try {
    const genre = req.params.genre;
    const games = await filtersRepository.filterGamesByGenre(genre);

    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function sortGamesByName(req, res) {
  try {
    const order = req.params.order;
    const games = await filtersRepository.sortGamesByName(order);

    res.status(200).json(games);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function filterProductsByPrice(req, res) {
  try {
    const minPrice = Number(req.params.minPrice);
    const maxPrice = Number(req.params.maxPrice);

    const products = await filtersRepository.filterProductsByPrice(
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

    const products = await filtersRepository.filterProductsByRentalPrice(
      minPrice, maxPrice, req.query.rentalDays
    );

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function sortProductsByPrice(req, res) {
  try {
    const order = req.params.order;
    const products = await filtersRepository.sortProductsByPrice(order);

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function sortProductsByRentalPrice(req, res) {
  try {
    const order = req.params.order;
    const products = await filtersRepository.sortProductsByRentalPrice(
      order, req.query.rentalDays
    );

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
