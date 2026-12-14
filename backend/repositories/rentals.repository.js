// Databaseadgang for udlejning; bruger rentals, rental_items, rental_extensions, game_copies, fines.
import db from "../db.js";

// getAllRentals - hent rækker fra rentals og rental_items
// getOverdueRentals - hent for sene rental_items
// getRentalsByCustomer - hent kundens udlejninger
// extendRental - forlæng rental_items med 7 eller 14 dage
// returnRental - aflever i transaktion, opdatér kopi og opret evt. bøde
// Status er 'Active' eller 'Returned'; én kopi må kun have én aktiv leje.
// Aflevering sætter returned_at, status 'Returned' og kopi 'Available'.
// Sen aflevering opretter bøde med daily_rate 20.00.
