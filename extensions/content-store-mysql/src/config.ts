export type MysqlContentStoreConfig = {
  baseUrl: string;
  database: string;
  connectionLimit?: number;
};

export const resolveMysqlBaseUrl = (config: MysqlContentStoreConfig) => {
  const url = new URL(config.baseUrl);
  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url.toString();
};

export const resolveMysqlDatabaseUrl = (config: MysqlContentStoreConfig) => {
  const url = new URL(config.baseUrl);
  url.pathname = `/${config.database}`;
  return url.toString();
};
