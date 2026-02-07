import { createPool } from "mysql2/promise";

import type { MysqlContentStoreConfig } from "./config.js";
import { resolveMysqlBaseUrl, resolveMysqlDatabaseUrl } from "./config.js";
import { contentStoreSchemaSql } from "./schema.js";

export type MysqlMigrationConfig = MysqlContentStoreConfig & {
  createDatabase?: boolean;
};

const splitStatements = (sql: string) =>
  sql
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);

export const runMysqlMigrations = async (config: MysqlMigrationConfig) => {
  if (config.createDatabase !== false) {
    const adminPool = createPool({
      uri: resolveMysqlBaseUrl(config),
      connectionLimit: 1,
      decimalNumbers: true,
    });
    try {
      await adminPool.query("CREATE DATABASE IF NOT EXISTS ??", [config.database]);
    } finally {
      await adminPool.end();
    }
  }

  const pool = createPool({
    uri: resolveMysqlDatabaseUrl(config),
    connectionLimit: config.connectionLimit ?? 5,
    decimalNumbers: true,
  });

  try {
    for (const statement of splitStatements(contentStoreSchemaSql)) {
      await pool.query(statement);
    }
  } finally {
    await pool.end();
  }
};
