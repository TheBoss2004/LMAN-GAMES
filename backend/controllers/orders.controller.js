// Controllere for ordrer; bruger orders, sales, sale_items, rentals, rental_items, inventory, game_copies, rental_rates, carts, cart_items.
import * as ordersRepository from "../repositories/orders.repository.js";

// getAllOrders - hent alle ordrer
// getOrdersByCustomer - hent kundens ordrer
// getOrderById - hent ordre efter id med varer
// checkout - gennemfør kurv med databasetransaktion
// Køb trækker fra inventory.quantity; leje vælger en 'Available' kopi og sætter den til 'Rented'.
