import { describe, expect, it, vi } from "vitest";

import { createSitePublisher } from "./site-adapter.js";

describe("site-adapter", () => {
  it("sends idempotency and auth headers", async () => {
    const fetchSpy = vi.fn(async () => ({
      ok: true,
      text: async () => "",
    }));
    vi.stubGlobal("fetch", fetchSpy as unknown as typeof fetch);

    const publisher = createSitePublisher({
      enabled: true,
      endpoint: "https://example.com/update",
      authToken: "secret",
      authHeader: "Authorization",
    });

    const result = await publisher.publish({
      id: "task-1",
      contentId: "content-1",
      target: { platform: "site" },
      bundle: { text: "hello", assets: [] },
      metadata: { contentHash: "hash-1" },
    });

    expect(result.status).toBe("success");
    const call = fetchSpy.mock.calls[0];
    expect(call[0]).toBe("https://example.com/update");
    const init = call[1] as RequestInit;
    const headers = init.headers as Record<string, string>;
    expect(headers["Idempotency-Key"]).toBeDefined();
    expect(headers.Authorization).toMatch(/^Bearer /);

    vi.unstubAllGlobals();
  });
});
