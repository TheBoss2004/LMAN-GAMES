import * as filtersRepository from "../repositories/filters.repository.js";

// Kontroller prisintervallet, inden vi søger i databasen.
function validPriceRange(minPrice, maxPrice) {
  return Number.isFinite(minPrice) && minPrice >= 0 && minPrice <= maxPrice
    && (Number.isFinite(maxPrice) || maxPrice === Infinity);
}

// Query-parametre kan være kommaseparerede eller gentaget.
function readList(value) {
  const list = [];
  if (value === undefined) {
    return list;
  }
  let values = value;
  if (!Array.isArray(values)) {
    values = [values];
  }
  for (const item of values) {
    if (typeof item !== "string") {
      return null;
    }
    const names = item.split(",");
    for (const name of names) {
      const trimmed = name.trim();
      if (trimmed !== "" && !list.includes(trimmed)) {
        list.push(trimmed);
      }
    }
  }
  return list;
}

// Søg efter spil ved hjælp af titlen.
export async function searchGames(req, res) {
  try {
    const search = req.params.search;
    const games = await filtersRepository.searchGames(search);

    res.status(200).json(games);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Vis kun spil på den valgte platform.
export async function filterGamesByPlatform(req, res) {
  try {
    const platform = req.params.platform;
    const games = await filtersRepository.filterGamesByPlatform(platform);

    res.status(200).json(games);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Vis kun spil med den valgte genre.
export async function filterGamesByGenre(req, res) {
  try {
    const genre = req.params.genre;
    const games = await filtersRepository.filterGamesByGenre(genre);

    res.status(200).json(games);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Sorter spillene efter titel.
export async function sortGamesByName(req, res) {
  try {
    const order = req.params.order;
    if (order !== "asc" && order !== "desc") {
      return res.status(400).json({ message: "Order must be asc or desc" });
    }
    const games = await filtersRepository.sortGamesByName(order);

    res.status(200).json(games);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Filtrer produkter efter købspris.
export async function filterProductsByPrice(req, res) {
  try {
    const minPrice = Number(req.params.minPrice);
    const maxPrice = Number(req.params.maxPrice);
    if (req.params.minPrice.trim() === "" || req.params.maxPrice.trim() === ""
        || !validPriceRange(minPrice, maxPrice) || !Number.isFinite(maxPrice)) {
      return res.status(400).json({ message: "Invalid price range" });
    }
    const products = await filtersRepository.filterProductsByPrice(minPrice, maxPrice);

    res.status(200).json(products);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Filtrer produkter efter lejepris og periode.
export async function filterProductsByRentalPrice(req, res) {
  try {
    const minPrice = Number(req.params.minPrice);
    const maxPrice = Number(req.params.maxPrice);
    const rentalDays = Number(req.query.rentalDays ?? 7);
    if (req.params.minPrice.trim() === "" || req.params.maxPrice.trim() === ""
        || !validPriceRange(minPrice, maxPrice) || !Number.isFinite(maxPrice)) {
      return res.status(400).json({ message: "Invalid price range" });
    }
    if (Array.isArray(req.query.rentalDays) || ![7, 14, 28].includes(rentalDays)) {
      return res.status(400).json({ message: "Rental days must be 7, 14 or 28" });
    }
    const products = await filtersRepository.filterProductsByRentalPrice(
      minPrice, maxPrice, rentalDays
    );

    res.status(200).json(products);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Sorter produkterne efter købspris.
export async function sortProductsByPrice(req, res) {
  try {
    const order = req.params.order;
    if (order !== "asc" && order !== "desc") {
      return res.status(400).json({ message: "Order must be asc or desc" });
    }
    const products = await filtersRepository.sortProductsByPrice(order);

    res.status(200).json(products);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Sorter produkterne efter lejepris.
export async function sortProductsByRentalPrice(req, res) {
  try {
    const order = req.params.order;
    const rentalDays = Number(req.query.rentalDays ?? 7);
    if (order !== "asc" && order !== "desc") {
      return res.status(400).json({ message: "Order must be asc or desc" });
    }
    if (Array.isArray(req.query.rentalDays) || ![7, 14, 28].includes(rentalDays)) {
      return res.status(400).json({ message: "Rental days must be 7, 14 or 28" });
    }
    const products = await filtersRepository.sortProductsByRentalPrice(order, rentalDays);

    res.status(200).json(products);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}

// Samlet filtrering: læs query-parametre, tjek dem og kald repository.
export async function filterGames(req, res) {
  try {
    const search = req.query.search ?? "";
    const mode = req.query.mode ?? "buy";
    const sort = req.query.sort ?? "name-asc";
    const rentalDays = Number(req.query.rentalDays ?? 7);
    const minPrice = Number(req.query.minPrice ?? 0);
    const maxPrice = Number(req.query.maxPrice ?? Infinity);
    const genres = readList(req.query.genres);
    const platforms = readList(req.query.platforms);

    if (typeof search !== "string" || genres === null || platforms === null) {
      return res.status(400).json({ message: "Invalid search or filters" });
    }
    if (mode !== "buy" && mode !== "rent") {
      return res.status(400).json({ message: "Mode must be buy or rent" });
    }
    if (!["name-asc", "name-desc", "price-asc", "price-desc"].includes(sort)) {
      return res.status(400).json({ message: "Invalid sort option" });
    }
    if (Array.isArray(req.query.rentalDays) || ![7, 14, 28].includes(rentalDays)) {
      return res.status(400).json({ message: "Rental days must be 7, 14 or 28" });
    }
    if (
      (req.query.minPrice !== undefined && (typeof req.query.minPrice !== "string" || req.query.minPrice.trim() === "")) ||
      (req.query.maxPrice !== undefined && (typeof req.query.maxPrice !== "string" || req.query.maxPrice.trim() === "" || !Number.isFinite(maxPrice))) ||
      !validPriceRange(minPrice, maxPrice)
    ) {
      return res.status(400).json({ message: "Invalid price range" });
    }

    const games = await filtersRepository.filterGames(
      search.trim(), genres, platforms, mode, rentalDays, minPrice, maxPrice, sort
    );

    res.status(200).json(games);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
}
