import { runMysqlMigrations } from "../src/migrate.js";

const baseUrl = process.env.OPENCLAW_CONTENT_DB_BASE_URL;
const database = process.env.OPENCLAW_CONTENT_DB_NAME;
const createDatabase = process.env.OPENCLAW_CONTENT_DB_CREATE !== "false";

if (!baseUrl || !database) {
  const missing = [!baseUrl ? "OPENCLAW_CONTENT_DB_BASE_URL" : null, !database ? "OPENCLAW_CONTENT_DB_NAME" : null]
    .filter(Boolean)
    .join(", ");
  throw new Error(`Missing required env vars: ${missing}`);
}

await runMysqlMigrations({
  baseUrl,
  database,
  createDatabase,
});

console.log("MySQL content store migrations completed.");
