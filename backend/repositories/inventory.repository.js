import db from "../db.js";

// Henter hele inventory.
// Vi henter også spillets titel og platform, så man kan se hvilket spil det er.
export async function getAllInventory() {
  const result = await db.query(`
    SELECT
      inventory.inventory_id,
      inventory.product_id,
      games.title,
      platforms.name AS platform,
      game_products.edition,
      inventory.quantity,
      inventory.minimum_stock
    FROM inventory
    JOIN game_products
      ON inventory.product_id = game_products.product_id
    JOIN games
      ON game_products.game_id = games.game_id
    JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    ORDER BY games.title ASC
  `);
  return result.rows;
}

// Henter de spil hvor quantity er lavere end minimum_stock.
// Så kan man se hvad der skal bestilles hjem.
export async function getLowStock() {
  const result = await db.query(`
    SELECT
      inventory.inventory_id,
      inventory.product_id,
      games.title,
      platforms.name AS platform,
      game_products.edition,
      inventory.quantity,
      inventory.minimum_stock
    FROM inventory
    JOIN game_products
      ON inventory.product_id = game_products.product_id
    JOIN games
      ON game_products.game_id = games.game_id
    JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    WHERE inventory.quantity < inventory.minimum_stock
    ORDER BY inventory.quantity ASC
  `);
  return result.rows;
}

// Opdaterer quantity og minimum_stock for et product.
// Hvert product har kun en række i inventory, så vi finder den med product_id.
export async function updateStock(productId, quantity, minimumStock) {
  const result = await db.query(
    `
    UPDATE inventory
    SET quantity = $1, minimum_stock = $2
    WHERE product_id = $3
    RETURNING *
  `,
    [quantity, minimumStock, productId],
  );
  return result.rows[0];
}

// Henter alle kopier af et product.
export async function getCopies(productId) {
  const result = await db.query(
    "SELECT * FROM game_copies WHERE product_id = $1 ORDER BY copy_id",
    [productId],
  );
  return result.rows;
}

// Opretter en ny kopi af et product.
// Databasen laver selv copy_id, og status bliver automatisk sat til Available.
export async function createCopy(productId, serialNumber) {
  const result = await db.query(
    `
    INSERT INTO game_copies (product_id, serial_number)
    VALUES ($1, $2)
    RETURNING *
  `,
    [productId, serialNumber],
  );
  return result.rows[0];
}
