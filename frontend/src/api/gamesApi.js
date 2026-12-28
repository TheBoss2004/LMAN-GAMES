import db from "../db.json";

export async function getGameById(id) {
  const game = db.games.find((item) => String(item.id) === String(id));

  if (!game) {
    throw new Error(`Game with id ${id} was not found`);
  }

  return game;
}
