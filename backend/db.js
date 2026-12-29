// Opret forbindelser til PostgreSQL med indstillinger fra .env.
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const db = new pg.Pool({
  host: process.env.PG_HOST,
  port: Number(process.env.PG_PORT),
  database: process.env.PG_DATABASE,
  user: process.env.PG_USER,
  password: process.env.PG_PASSWORD,
});

export default db;
