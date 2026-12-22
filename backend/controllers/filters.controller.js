import * as filtersRepository from "../repositories/filters.repository.js";

const sorts = ["name-asc", "name-desc", "price-asc", "price-desc"];

function invalid(message) {
  const error = new Error(message);
  error.status = 400;
  throw error;
}

function readOrder(order) {
  if (order !== "asc" && order !== "desc") invalid("Order must be asc or desc");
  return order;
}

function readRentalDays(value = "7") {
  if (!["7", "14", "28"].includes(String(value)) || Array.isArray(value)) {
    invalid("Rental days must be 7, 14 or 28");
  }
  return Number(value);
}

function priceRange(min = "0", max) {
  const parse = (value) => {
    if (typeof value !== "string" || value.trim() === "") invalid("Invalid price range");
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) invalid("Invalid price range");
    return number;
  };
  const lower = parse(min);
  const upper = max === undefined ? Infinity : parse(max);
  if (lower > upper) invalid("Invalid price range");
  return [lower, upper];
}

function list(value) {
  if (value === undefined) return [];
  const values = Array.isArray(value) ? value : [value];
  if (values.some(item => typeof item !== "string")) invalid("Invalid filter list");
  return [...new Set(values.flatMap(item => item.split(",")).map(item => item.trim()).filter(Boolean))];
}

function handleError(res, error) {
  if (error.status === 400) return res.status(400).json({ message: error.message });
  console.error(error);
  return res.status(500).json({ message: "Internal server error" });
}

export async function searchGames(req, res) {
  try {
    res.status(200).json(await filtersRepository.searchGames(req.params.search));
  } catch (error) {
    handleError(res, error);
  }
}

export async function filterGamesByPlatform(req, res) {
  try {
    res.status(200).json(await filtersRepository.filterGamesByPlatform(req.params.platform));
  } catch (error) {
    handleError(res, error);
  }
}

export async function filterGamesByGenre(req, res) {
  try {
    res.status(200).json(await filtersRepository.filterGamesByGenre(req.params.genre));
  } catch (error) {
    handleError(res, error);
  }
}

export async function sortGamesByName(req, res) {
  try {
    res.status(200).json(await filtersRepository.sortGamesByName(readOrder(req.params.order)));
  } catch (error) {
    handleError(res, error);
  }
}

export async function filterProductsByPrice(req, res) {
  try {
    const [min, max] = priceRange(req.params.minPrice, req.params.maxPrice);
    res.status(200).json(await filtersRepository.filterProductsByPrice(min, max));
  } catch (error) {
    handleError(res, error);
  }
}

export async function filterProductsByRentalPrice(req, res) {
  try {
    const [min, max] = priceRange(req.params.minPrice, req.params.maxPrice);
    res.status(200).json(await filtersRepository.filterProductsByRentalPrice(min, max, readRentalDays(req.query.rentalDays)));
  } catch (error) {
    handleError(res, error);
  }
}

export async function sortProductsByPrice(req, res) {
  try {
    res.status(200).json(await filtersRepository.sortProductsByPrice(readOrder(req.params.order)));
  } catch (error) {
    handleError(res, error);
  }
}

export async function sortProductsByRentalPrice(req, res) {
  try {
    res.status(200).json(await filtersRepository.sortProductsByRentalPrice(readOrder(req.params.order), readRentalDays(req.query.rentalDays)));
  } catch (error) {
    handleError(res, error);
  }
}

// Kombiner søgning, platform, genre, pris og sortering i ét kald.
export async function filterGames(req, res) {
  try {
    const { mode = "buy", sort = "name-asc", search = "" } = req.query;
    if (!["buy", "rent"].includes(mode)) invalid("Mode must be buy or rent");
    if (!sorts.includes(sort)) invalid("Invalid sort option");
    if (typeof search !== "string") invalid("Invalid search");
    const [minPrice, maxPrice] = priceRange(req.query.minPrice, req.query.maxPrice);
    const filters = {
      mode,
      sort,
      search: search.trim(),
      rentalDays: readRentalDays(req.query.rentalDays),
      genres: list(req.query.genres),
      platforms: list(req.query.platforms),
      minPrice,
      maxPrice
    };
    res.status(200).json(await filtersRepository.filterGames(filters));
  } catch (error) {
    handleError(res, error);
  }
}
