# Combined catalogue filters

`GET /games/filter` combines all catalogue filters in one request. Existing
individual search, filter and sort endpoints remain available.

| Query parameter | Accepted values | Default |
| --- | --- | --- |
| search | title substring (case-insensitive) | empty |
| genres | comma-separated or repeated exact genre names | all |
| platforms | comma-separated or repeated exact platform names | all |
| mode | buy, rent | buy |
| rentalDays | 7, 14, 28 | 7 |
| minPrice | non-negative number | 0 |
| maxPrice | non-negative number | no maximum |
| sort | name-asc, name-desc, price-asc, price-desc | name-asc |

Example:
`GET /games/filter?mode=rent&rentalDays=14&minPrice=10&maxPrice=100&sort=price-asc`

Each matching game includes its matching products and a numeric
`display_price` (the lowest matching product price). Stock is returned
unchanged, not used as a filter. Missing prices are excluded. Bad query values
return 400.

Run the automated filter tests with `npm test` in the backend folder
(Node 22.3+; module mocking is experimental). Tests use fixture data instead
of a live PostgreSQL database. The Bruno collection also includes a combined
filter request for manual integration testing against the team's local DB.

## Games and Products

Games supports GET list/detail/images/developers/publishers, POST, PUT, DELETE,
and POST/DELETE on game genres, developers, publishers and images. Image
creation takes an existing image path (not a binary upload). Setting
`is_cover: true` inserts the image first, then sets it as the cover with one UPDATE.

Products supports GET list/detail/by game, POST, PUT, DELETE, and
GET/POST/PUT for rental rates. Product creation initializes inventory with
the database defaults. Product deletion removes its own rental rates and
inventory after checking for related copies, cart items and sales. If
related records exist, the API returns 409 without deleting anything.
Game deletion
also returns 409 if referenced; remove the dependent associations first.
PUT expects the complete game or product body, as in the Bruno request
examples.

The existing Bruno collection has request examples for these routes.
Their sample IDs may already refer to existing records. Use a disposable
local test database, create a new game/product, and replace the example
IDs with the IDs returned by POST before running update/delete requests.
GET returns 200, successful POST 201, PUT 200, DELETE 204; invalid input
400, missing record 404, unique/foreign key conflicts 409.

The SQL was checked against the supplied database dump (schema dated
2026-12-14). On 22 December 2026, the backup was restored into a separate
PostgreSQL 18.6 database and the Express server was tested with 53 HTTP
requests; all passed, covering all 34 Games, Products and Filters routes,
including success and error cases. Temporary records were created and removed
in the isolated copy. The team's own running database was not changed.

Games return release_date as text (YYYY-MM-DD) so a SQL DATE is not shifted
back a day when converted to UTC in JavaScript. The database column is still
a DATE. The Bruno collection now also includes read-only checks for missing
games/products (404) and an invalid combined price range (400).

The regular npm test suite uses mocked game data and database responses. These
are local prototype routes, without authentication/authorization yet.
Do not expose them on a public server before adding admin access controls.

## Code style for the group

Repository functions use individual parameters, parameterized SQL blocks and
explicit results (rows or rowCount). Controllers read request values, check
them with simple if statements, call the repository and return the HTTP
status. The small shared validation file only checks IDs, prices and dates.

As Peter explained, explicit database transactions are outside the first
semester syllabus. The repositories use ordinary db.query() calls and
simple SQL. Multi-step operations are not atomic: if a later query fails,
an earlier successful query remains saved. The local prototype checks
product references before deleting stock or prices and inserts an image
before replacing the cover to reduce that risk. A failed operation may
require checking and correcting the data manually. Tests are separate
from application code.
