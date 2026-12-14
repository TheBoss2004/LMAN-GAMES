import db from "../db.js";

export async function getAllGames() {
    const result = await db.query(`
        SELECT *
        FROM games
        ORDER BY title ASC
    `);

    return result.rows;
}