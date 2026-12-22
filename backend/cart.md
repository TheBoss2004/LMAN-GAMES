# Shopping cart API

The cart uses the existing carts and cart_items tables. Routes call the
controller, which validates the request and calls a repository with ordinary
parameterized SQL queries. No database schema changes or new packages are
needed.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /carts/:customerId | Get customer's cart, items and total_price |
| POST | /carts/:customerId/items | Add a purchase or rental |
| PUT | /carts/:customerId/items/:itemId | Update quantity or rental duration |
| DELETE | /carts/:customerId/items/:itemId | Remove item |

An existing customer without a cart gets an empty list and total_price 0.
The cart is created the first time a valid item is added, not by GET.

POST example:
```json
{"product_id":1,"item_type":"Purchase","quantity":1}
```
For a rental, send item_type Rental, quantity 1 and duration_days 7, 14 or 28.
Adding another purchase of the same product increases its quantity (200);
a new item returns 201. Adding the same rental twice returns 409. Change the
rental period using PUT with `{"duration_days":14}`. Purchases have no
rental duration. Stock and rental price availability are checked on add or
update. If a price is missing when reading the cart, total_price is null
rather than calculating a misleading total. Delete returns 204.

## Testing with Bruno

Use a test customer and products with enough available stock. The existing
Bruno examples use customer 1 and example item IDs. Always use the actual
cart_item_id returned by POST in the PUT/DELETE URLs; the hardcoded examples
may refer to older data. The added rental duration example has the same rule.
The invalid 21-day example must return 400 before writing anything.

On 22 December 2026 the Express endpoints were verified with 26 HTTP checks
on an isolated copy of the supplied 14 December PostgreSQL backup. All passed,
including cart totals, invalid inputs, insufficient stock, duplicate rentals,
and ensuring an item ID is scoped to the cart whose customer ID is in the
URL. The original database was not changed.

## Checkout is a separate task

The cart does not reduce inventory, reserve rental copies, create orders,
or check out. Availability and prices must be checked again at checkout.
The agreed unpaid fine restrictions, active rental limit and any ownership
rules must be enforced at checkout when that module is implemented. Multiple
requests may change stock between cart and checkout. The current local
prototype has no authentication; customer IDs are supplied in URLs and are
not proof of customer identity. Do not expose it publicly.
