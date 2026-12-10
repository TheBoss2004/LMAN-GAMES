import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "LMAN GAMES API" });
});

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