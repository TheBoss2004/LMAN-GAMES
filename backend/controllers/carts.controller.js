// Controllere for indkøbskurve; bruger carts, cart_items.
import * as cartsRepository from "../repositories/carts.repository.js";

// getCart - hent kundens kurv
// addCartItem - tilføj vare, opret kurv hvis nødvendigt
// updateCartItem - ret vare i kurven
// removeCartItem - fjern vare fra kurven
// item_type er 'Purchase' eller 'Rental'; køb har ingen duration_days.
// Leje har antal 1 og varighed 7, 14 eller 28 dage.
