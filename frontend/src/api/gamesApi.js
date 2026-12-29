import db from "../db.json";

export async function getGameById(id) {
  const game = db.games.find((item) => String(item.id) === String(id));

  if (!game) {
    throw new Error(`Game with id ${id} was not found`);
  }

  return game;
}

// Hent spil til udlejning fra backend.
export async function getRentalGames() {
    const response = await fetch("http://localhost:3000/games/filter?mode=rent");

    if (!response.ok) {
        throw new Error("Could not load games");
    }

    return await response.json();
}

// Hent data fra det lokale API.
async function getApiData(address) {
    const response = await fetch("http://localhost:3000" + address);
    if (!response.ok) {
        throw new Error("Could not load data");
    }
    return await response.json();
}

// Hent valgmulighederne til filtrene fra databasen.
export async function getGenres() {
    return await getApiData("/genres");
}

export async function getPlatforms() {
    return await getApiData("/platforms");
}

// Send valgte filtre til backend som query-parametre.
export async function getCatalogueGames(mode, sort, genre, platform, price) {
    const params = new URLSearchParams();
    params.set("mode", mode);
    params.set("sort", sort === "newest" ? "name-asc" : sort);

    if (genre) params.set("genres", genre);
    if (platform) params.set("platforms", platform);

    if (price) {
        const [minPrice, maxPrice] = price.split("-");
        params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
    }

    const games = await getApiData("/games/filter?" + params.toString());

    // Nyeste først betyder seneste udgivelsesdato.
    if (sort === "newest") {
        games.sort((first, second) =>
            (second.release_date || "").localeCompare(first.release_date || "")
        );
    }

    return games;
}
