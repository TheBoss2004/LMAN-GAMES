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