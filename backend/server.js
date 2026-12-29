import express from "express";
import cors from "cors";
import db from "./db.js";
import { genresRouter } from "./routes/genres.router.js";
import { platformsRouter } from "./routes/platforms.router.js";
import { developersRouter } from "./routes/developers.router.js";
import { publishersRouter } from "./routes/publishers.router.js";
import { ageRatingsRouter } from "./routes/ageRatings.router.js";
import { filtersRouter } from "./routes/filters.router.js";
import { gamesRouter } from "./routes/games.router.js";
import { productsRouter } from "./routes/products.router.js";
import { customersRouter } from "./routes/customers.router.js";
import { inventoryRouter } from "./routes/inventory.router.js";
import { cartsRouter } from "./routes/carts.router.js";
import { ordersRouter } from "./routes/orders.router.js";
import { rentalsRouter } from "./routes/rentals.router.js";
import { finesRouter } from "./routes/fines.router.js";
import { notificationsRouter } from "./routes/notifications.router.js";

const app = express();
const port = 3000;

// Tillad frontendens kald og læs JSON fra forespørgsler.
app.use(cors());
app.use(express.json());

// Tilknyt hver router til sin adresse i APIet.
app.use("/genres", genresRouter);
app.use("/platforms", platformsRouter);
app.use("/developers", developersRouter);
app.use("/publishers", publishersRouter);
app.use("/age-ratings", ageRatingsRouter);
app.use(filtersRouter);
app.use("/games", gamesRouter);
app.use("/products", productsRouter);
app.use("/customers", customersRouter);
app.use("/inventory", inventoryRouter);
app.use("/carts", cartsRouter);
app.use("/orders", ordersRouter);
app.use("/rentals", rentalsRouter);
app.use("/fines", finesRouter);
app.use("/notifications", notificationsRouter);

app.get("/", (req, res) => {
  res.json({ message: "LMAN GAMES API" });
});

// Tjek at forbindelsen til databasen virker.
db.query("SELECT NOW()")
  .then(() => {
    console.log("Database connected successfully");
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
  });

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
