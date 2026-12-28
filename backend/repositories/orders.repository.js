import db from "../db.js";

// Henter alle ordrer
// Tager også navn og email med så man kan se hvem der har bestilt
export async function getAllOrders() {
  const result = await db.query(`
    SELECT
      orders.order_id,
      orders.customer_id,
      customers.first_name,
      customers.last_name,
      customers.email,
      orders.order_date
    FROM orders
    JOIN customers
      ON orders.customer_id = customers.customer_id
    ORDER BY orders.order_date DESC
  `);
  return result.rows;
}

// Henter alle ordrer for en kunde, de nyeste kommer først
export async function getOrdersByCustomer(customerId) {
  const result = await db.query(
    "SELECT * FROM orders WHERE customer_id = $1 ORDER BY order_date DESC",
    [customerId],
  );
  return result.rows;
}

// Henter en ordre med de spil der er købt og lejet
// Her er der tre queries istedet for en kæmpe stor, og så samler vi det til sidst
export async function getOrderById(orderId) {
  // 1. Selve ordren og hvem kunden er
  const orderResult = await db.query(
    `
    SELECT
      orders.order_id,
      orders.customer_id,
      customers.first_name,
      customers.last_name,
      customers.email,
      orders.order_date
    FROM orders
    JOIN customers
      ON orders.customer_id = customers.customer_id
    WHERE orders.order_id = $1
  `,
    [orderId],
  );
  const order = orderResult.rows[0];

  // Findes ordren ikke er der ingen grund til at hente resten
  if (!order) {
    return undefined;
  }

  // 2. De spil der er købt
  const saleItems = await db.query(
    `
    SELECT
      sale_items.sale_item_id,
      sale_items.product_id,
      games.title,
      platforms.name AS platform,
      game_products.edition,
      sale_items.quantity,
      sale_items.purchase_price
    FROM sales
    JOIN sale_items
      ON sales.sale_id = sale_items.sale_id
    JOIN game_products
      ON sale_items.product_id = game_products.product_id
    JOIN games
      ON game_products.game_id = games.game_id
    JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    WHERE sales.order_id = $1
    ORDER BY sale_items.sale_item_id
  `,
    [orderId],
  );

  // 3. De spil der er lejet, her finder vi spillet gennem den kopi der er lejet ud
  const rentalItems = await db.query(
    `
    SELECT
      rental_items.rental_item_id,
      rental_items.copy_id,
      game_copies.serial_number,
      game_copies.product_id,
      games.title,
      platforms.name AS platform,
      game_products.edition,
      rental_items.duration_days,
      rental_items.rental_price,
      rental_items.due_date,
      rental_items.returned_at,
      rental_items.status
    FROM rentals
    JOIN rental_items
      ON rentals.rental_id = rental_items.rental_id
    JOIN game_copies
      ON rental_items.copy_id = game_copies.copy_id
    JOIN game_products
      ON game_copies.product_id = game_products.product_id
    JOIN games
      ON game_products.game_id = games.game_id
    JOIN platforms
      ON game_products.platform_id = platforms.platform_id
    WHERE rentals.order_id = $1
    ORDER BY rental_items.rental_item_id
  `,
    [orderId],
  );

  order.sale_items = saleItems.rows;
  order.rental_items = rentalItems.rows;
  return order;
}

// Laver kundens kurv om til en ordre
// Det hele er i en transaction så enten går det hele igennem eller også bliver intet gemt
// Kan købet ikke lade sig gøre sender vi en fejl med koden CHECKOUT til controlleren
export async function checkout(customerId) {
  // Alle queries skal bruge den samme client ellers er de ikke med i transaction
  const client = await db.connect();
  try {
    await client.query("BEGIN");

    // Finder kundens kurv
    // FOR UPDATE låser kurven så man ikke kan komme til at købe den to gange på samme tid
    const cartResult = await client.query(
      "SELECT * FROM carts WHERE customer_id = $1 FOR UPDATE",
      [customerId],
    );
    const cart = cartResult.rows[0];
    if (!cart) {
      throw { code: "CHECKOUT", message: "Cart is empty" };
    }

    // Henter det der ligger i kurven med de priser der er lige nu
    // Varene bliver altid taget i samme rækkefølge så to checkouts ikke låser for hinanden
    const itemsResult = await client.query(
      `
      SELECT
        cart_items.product_id,
        cart_items.item_type,
        cart_items.quantity,
        cart_items.duration_days,
        games.title,
        game_products.price AS purchase_price,
        rental_rates.price AS rental_price
      FROM cart_items
      JOIN game_products
        ON cart_items.product_id = game_products.product_id
      JOIN games
        ON game_products.game_id = games.game_id
      LEFT JOIN rental_rates
        ON cart_items.product_id = rental_rates.product_id
        AND cart_items.duration_days = rental_rates.duration_days
      WHERE cart_items.cart_id = $1
      ORDER BY cart_items.product_id
    `,
      [cart.cart_id],
    );
    const items = itemsResult.rows;
    if (items.length === 0) {
      throw { code: "CHECKOUT", message: "Cart is empty" };
    }

    // Opretter ordren, databasen laver selv order_id og order_date
    const orderResult = await client.query(
      "INSERT INTO orders (customer_id) VALUES ($1) RETURNING *",
      [customerId],
    );
    const order = orderResult.rows[0];
    order.sale_items = [];
    order.rental_items = [];

    const purchases = items.filter((item) => item.item_type === "Purchase");
    const rentals = items.filter((item) => item.item_type === "Rental");

    // Køb: laver kun en række i sales hvis der faktisk er noget der skal købes
    if (purchases.length > 0) {
      const saleResult = await client.query(
        "INSERT INTO sales (order_id) VALUES ($1) RETURNING *",
        [order.order_id],
      );
      const sale = saleResult.rows[0];

      for (const item of purchases) {
        // Tjekker lageret og trækker fra i samme query så vi ikke kommer til at sælge for mange
        const stockResult = await client.query(
          `
          UPDATE inventory
          SET quantity = quantity - $1
          WHERE product_id = $2 AND quantity >= $1
          RETURNING *
        `,
          [item.quantity, item.product_id],
        );
        // Kommer der ikke noget tilbage er der ikke nok på lager
        if (!stockResult.rows[0]) {
          throw {
            code: "CHECKOUT",
            message: `Not enough stock of ${item.title}`,
          };
        }

        // Gemmer prisen her så den ikke ændre sig hvis spillet skifter pris senere
        const saleItemResult = await client.query(
          `
          INSERT INTO sale_items (sale_id, product_id, quantity, purchase_price)
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `,
          [sale.sale_id, item.product_id, item.quantity, item.purchase_price],
        );
        order.sale_items.push(saleItemResult.rows[0]);
      }
    }

    // Leje: samme ide, laver kun en række i rentals hvis der er noget der skal lejes
    if (rentals.length > 0) {
      const rentalResult = await client.query(
        "INSERT INTO rentals (order_id) VALUES ($1) RETURNING *",
        [order.order_id],
      );
      const rental = rentalResult.rows[0];

      for (const item of rentals) {
        // Er der ikke nogen lejepris for den periode kan spillet ikke lejes
        if (item.rental_price === null) {
          throw {
            code: "CHECKOUT",
            message: `No rental price for ${item.title}`,
          };
        }

        // Finder en ledig kopi og sætter den til Rented
        // SKIP LOCKED springer dem over som en anden kunde er igang med at leje
        const copyResult = await client.query(
          `
          UPDATE game_copies
          SET status = 'Rented'
          WHERE copy_id = (
            SELECT copy_id
            FROM game_copies
            WHERE product_id = $1 AND status = 'Available'
            ORDER BY copy_id
            LIMIT 1
            FOR UPDATE SKIP LOCKED
          )
          RETURNING *
        `,
          [item.product_id],
        );
        const copy = copyResult.rows[0];
        if (!copy) {
          throw {
            code: "CHECKOUT",
            message: `No available copies of ${item.title}`,
          };
        }

        // Databasen regner selv due_date ud fra hvor mange dage man lejer
        // CAST er der så databasen ved at $3 er et helt tal når den skal ganges med en dag
        const rentalItemResult = await client.query(
          `
          INSERT INTO rental_items (rental_id, copy_id, duration_days, rental_price, due_date)
          VALUES ($1, $2, $3, $4, NOW() + CAST($3 AS smallint) * INTERVAL '1 day')
          RETURNING *
        `,
          [
            rental.rental_id,
            copy.copy_id,
            item.duration_days,
            item.rental_price,
          ],
        );
        order.rental_items.push(rentalItemResult.rows[0]);
      }
    }

    // Tømmer kurven men selve kurven bliver
    await client.query("DELETE FROM cart_items WHERE cart_id = $1", [
      cart.cart_id,
    ]);

    await client.query("COMMIT");
    return order;
  } catch (error) {
    // Går noget galt bliver det hele fortrudt
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // Giver forbindelsen tilbage igen, også selvom der kom en fejl
    client.release();
  }
}
