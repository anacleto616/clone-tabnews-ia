import { Pool } from "pg";
import { getDatabaseConfig } from "./database-config.mjs";

const database = new Pool({
  ...getDatabaseConfig(),
  connectionTimeoutMillis: 5000,
});

export default database;
