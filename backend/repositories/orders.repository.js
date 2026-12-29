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

// Laver kundens kurv om til en ordre.
// Alle varer tjekkes, før vi ændrer lager og opretter ordren.
export async function checkout(customerId) {
  const cartResult = await db.query(
    "SELECT * FROM carts WHERE customer_id = $1", [customerId]
  );
  const cart = cartResult.rows[0];
  if (!cart) {
    throw { code: "CHECKOUT", message: "Cart is empty" };
  }

  const itemsResult = await db.query(`
    SELECT cart_items.*, games.title, game_products.game_id,
           game_products.price AS purchase_price,
           rental_rates.price AS rental_price,
           inventory.quantity AS stock
    FROM cart_items
    JOIN game_products ON cart_items.product_id = game_products.product_id
    JOIN games ON game_products.game_id = games.game_id
    LEFT JOIN rental_rates ON cart_items.product_id = rental_rates.product_id
      AND cart_items.duration_days = rental_rates.duration_days
    LEFT JOIN inventory ON inventory.product_id = game_products.product_id
    WHERE cart_items.cart_id = $1
    ORDER BY cart_items.product_id
  `, [cart.cart_id]);
  const items = itemsResult.rows;

  if (items.length === 0) {
    throw { code: "CHECKOUT", message: "Cart is empty" };
  }

  const purchases = items.filter((item) => item.item_type === "Purchase");
  const rentals = items.filter((item) => item.item_type === "Rental");

  // Højst fem aktive lejemål, og kun ét eksemplar af samme spil.
  if (rentals.length > 0) {
    const activeResult = await db.query(`
      SELECT game_products.game_id
      FROM rental_items
      JOIN rentals ON rental_items.rental_id = rentals.rental_id
      JOIN orders ON rentals.order_id = orders.order_id
      JOIN game_copies ON rental_items.copy_id = game_copies.copy_id
      JOIN game_products ON game_copies.product_id = game_products.product_id
      WHERE orders.customer_id = $1 AND rental_items.status = 'Active'
    `, [customerId]);

    if (activeResult.rows.length + rentals.length > 5) {
      throw { code: "CHECKOUT", message: "Maximum five active rentals" };
    }

    const gameIds = activeResult.rows.map((rental) => rental.game_id);
    for (const item of rentals) {
      if (gameIds.includes(item.game_id)) {
        throw { code: "CHECKOUT", message: "You can only rent one copy of the same game" };
      }
      gameIds.push(item.game_id);
    }
  }

  for (const item of purchases) {
    if (item.stock === null || item.stock < item.quantity) {
      throw { code: "CHECKOUT", message: "Not enough stock of " + item.title };
    }
  }

  for (const item of rentals) {
    if (item.rental_price === null) {
      throw { code: "CHECKOUT", message: "No rental price for " + item.title };
    }
    const available = await db.query(`
      SELECT copy_id
      FROM game_copies
      WHERE product_id = $1 AND status = 'Available'
      ORDER BY copy_id
    `, [item.product_id]);
    if (available.rows.length === 0) {
      throw { code: "CHECKOUT", message: "No available copies of " + item.title };
    }
    item.availableCopies = available.rows;
  }

  // Betingelserne i UPDATE sikrer, at lageret ikke bliver negativt,
  // og at den samme kopi ikke kan udlejes to gange samtidig.
  for (const item of purchases) {
    const stock = await db.query(`
      UPDATE inventory
      SET quantity = quantity - $1
      WHERE product_id = $2 AND quantity >= $1
      RETURNING *
    `, [item.quantity, item.product_id]);
    if (!stock.rows[0]) {
      throw { code: "CHECKOUT", message: "Not enough stock of " + item.title };
    }
  }

  for (const item of rentals) {
    for (const available of item.availableCopies) {
      const copy = await db.query(`
        UPDATE game_copies
        SET status = 'Rented'
        WHERE copy_id = $1 AND status = 'Available'
        RETURNING *
      `, [available.copy_id]);
      if (copy.rows[0]) {
        item.copyId = copy.rows[0].copy_id;
        break;
      }
    }
    if (!item.copyId) {
      throw { code: "CHECKOUT", message: "No available copies of " + item.title };
    }
  }

  // Gem ordren, købene og udlejningerne.
  // Uden transaktion kan tidligere ændringer allerede være gemt ved en senere fejl.
  const orderResult = await db.query(
    "INSERT INTO orders (customer_id) VALUES ($1) RETURNING *", [customerId]
  );
  const order = orderResult.rows[0];
  order.sale_items = [];
  order.rental_items = [];

  // Opret kun en salgsrække, hvis kurven indeholder køb.
  if (purchases.length > 0) {
    const saleResult = await db.query(
      "INSERT INTO sales (order_id) VALUES ($1) RETURNING *", [order.order_id]
    );
    for (const item of purchases) {
      const result = await db.query(`
        INSERT INTO sale_items (sale_id, product_id, quantity, purchase_price)
        VALUES ($1, $2, $3, $4)
        RETURNING *
      `, [saleResult.rows[0].sale_id, item.product_id, item.quantity, item.purchase_price]);
      order.sale_items.push(result.rows[0]);
    }
  }

  // Opret kun en udlejningsrække, hvis kurven indeholder leje.
  if (rentals.length > 0) {
    const rentalResult = await db.query(
      "INSERT INTO rentals (order_id) VALUES ($1) RETURNING *", [order.order_id]
    );
    for (const item of rentals) {
      // Læg den valgte lejeperiode til dagens dato.
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + item.duration_days);

      const result = await db.query(`
        INSERT INTO rental_items (rental_id, copy_id, duration_days, rental_price, due_date)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `, [rentalResult.rows[0].rental_id, item.copyId, item.duration_days, item.rental_price, dueDate]);
      order.rental_items.push(result.rows[0]);
    }
  }

  // Fjern kun de varer, som blev læst fra kurven.
  for (const item of items) {
    await db.query("DELETE FROM cart_items WHERE cart_item_id = $1", [item.cart_item_id]);
  }

  return order;
}
