// Databaseadgang for indkøbskurve; bruger carts, cart_items.
import db from "../db.js";

// getCart - hent rækker fra carts og cart_items
// addCartItem - opret række i cart_items
// updateCartItem - ret række i cart_items
// removeCartItem - slet række fra cart_items
// item_type er 'Purchase' eller 'Rental'; køb har ingen duration_days.
// Leje har antal 1 og varighed 7, 14 eller 28 dage.
