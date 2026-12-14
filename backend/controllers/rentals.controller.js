// Controllere for udlejning; bruger rentals, rental_items, rental_extensions, game_copies, fines.
import * as rentalsRepository from "../repositories/rentals.repository.js";

// getAllRentals - hent alle udlejninger
// getOverdueRentals - hent for sene udlejninger
// getRentalsByCustomer - hent kundens udlejninger
// extendRental - forlæng med 7 eller 14 dage
// returnRental - aflever med databasetransaktion og opdatér kopi
// rental_items.status er 'Active' eller 'Returned'; én kopi har kun én aktiv leje.
// Sen aflevering opretter bøde med daily_rate 20.00.
