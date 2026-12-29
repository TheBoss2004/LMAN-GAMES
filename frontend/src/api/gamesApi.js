// Hent ét spil og dets oplysninger fra de eksisterende endpoints.
export async function getGameById(id) {
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        throw new Error("Game not found");
    }
    const game = await getApiData("/games/" + id);
    const allGames = await getApiData("/games");
    const details = allGames.find(item => item.game_id === game.game_id);
    const images = await getApiData("/games/" + id + "/images");
    const developers = await getApiData("/games/" + id + "/developers");
    const publishers = await getApiData("/games/" + id + "/publishers");
    const products = await getApiData("/products/game/" + id);

    return {
        id: game.game_id,
        title: game.title,
        description: game.description,
        releaseDate: game.release_date,
        genres: details ? details.genres.filter(Boolean) : [],
        ageRating: details?.age_rating ? "PEGI " + details.age_rating : "Not specified",
        developer: developers.map(developer => developer.name).join(", "),
        publisher: publishers.map(publisher => publisher.name).join(", "),
        images: images,
        platforms: products
    };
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
        if (response.status === 404) throw new Error("Game not found");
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
export async function getCatalogueGames(mode, sort, genre, platform, price, search = "") {
    const params = new URLSearchParams();
    params.set("mode", mode);
    params.set("sort", sort === "newest" ? "name-asc" : sort);

    if (search) params.set("search", search);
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
