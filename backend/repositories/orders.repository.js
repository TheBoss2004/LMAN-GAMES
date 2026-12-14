// Databaseadgang for ordrer; bruger orders, sales, sale_items, rentals, rental_items, inventory, game_copies, rental_rates, carts, cart_items.
import db from "../db.js";

// getAllOrders - hent ordrer fra orders og relaterede tabeller
// getOrdersByCustomer - hent kundens ordrer
// getOrderById - find ordre og ordrelinjer
// checkout - gennemfør køb og leje i en databasetransaktion
// Køb trækker fra inventory.quantity; leje reserverer 'Available' kopi som 'Rented'.
