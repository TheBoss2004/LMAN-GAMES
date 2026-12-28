# Rentals API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /rentals | List rentals with game and customer IDs |
| GET | /rentals/overdue | List active rentals past their due date |
| GET | /rentals/customer/:customerId | List a customer's rental history |
| POST | /rentals/items/:itemId/extend | Extend a rental |
| PUT | /rentals/items/:itemId/return | Return a rental |

The extension body is {"extension_days": 7} or {"extension_days": 14}.
Extensions use the current rental rate for the product and save the old
and new due dates in rental_extensions. The original rental price and
duration remain unchanged. Returned or overdue rentals cannot be extended;
a missing or zero extension rate is also rejected with 409.

Returning changes rental_items.status to Returned, records returned_at
and makes the game copy Available. A late return creates a fine of 20 kr
per started overdue 24-hour period, capped at the current purchase price
in game_products. A free product has no fine. Repeated returns get 409.

The repository uses WITH (named intermediate results) for the extension
and return statements. The database executes each as one SQL statement,
so a failed history or fine insert cannot leave the other updates
partially applied. There is no explicit transaction management.

## Bruno

Use a separate test database. Use an active, not overdue rental item ID
for testRentalItemId and a different active, overdue rental item ID for
testOverdueRentalItemId. Set the Bruno variables or replace the placeholders
in the URLs with those IDs. Extend and return the first item, then return
the second. Do not use real rental IDs for destructive tests.

On 28 December 2026, 28 expanded API/database checks and all 6 Bruno CLI
requests passed on isolated PostgreSQL copies, including concurrent returns,
concurrent extensions, the fine cap and forced write failures.

Orders/checkout creates rental items and reserves copies; it is a separate
module. The checkout and fine payment integration still needs testing when
those modules are implemented. The local prototype does not authenticate
the caller, so these endpoints must not be exposed publicly.
