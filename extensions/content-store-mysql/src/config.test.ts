import { describe, expect, it } from "vitest";

import { resolveMysqlBaseUrl, resolveMysqlDatabaseUrl } from "./config.js";

describe("content-store-mysql config", () => {
  it("resolves database url from base", () => {
    const url = resolveMysqlDatabaseUrl({
      baseUrl: "mysql://user:pass@localhost:3306",
      database: "openclaw_content",
    });
    expect(url).toBe("mysql://user:pass@localhost:3306/openclaw_content");
  });

  it("resolves base url without database path", () => {
    const url = resolveMysqlBaseUrl({
      baseUrl: "mysql://user:pass@localhost:3306/openclaw_content",
      database: "openclaw_content",
    });
    expect(url).toBe("mysql://user:pass@localhost:3306/");
  });
});
