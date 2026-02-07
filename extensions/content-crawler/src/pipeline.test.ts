import { describe, expect, it, vi } from "vitest";

import type { ContentStore } from "@openclaw/content-core";
import { runCrawler } from "./pipeline.js";

describe("content-crawler pipeline", () => {
  it("stores new content", async () => {
    const store: ContentStore = {
      upsertSource: vi.fn(async () => {}),
      upsertRawContent: vi.fn(async () => {}),
      upsertContent: vi.fn(async () => ({ contentId: "id", isNew: true })),
      upsertAssets: vi.fn(async () => {}),
      linkContentAssets: vi.fn(async () => {}),
      recordPublishResult: vi.fn(async () => {}),
    };

    const result = await runCrawler(
      {
        concurrency: 1,
        sources: [{ id: "wikipedia", kind: "wikipedia", urls: ["https://example.com"] }],
      },
      {
        store,
        fetcher: async () => ({
          url: "https://example.com",
          status: 200,
          headers: { "content-type": "text/html" },
          text: "<html><head><title>Example</title></head><body>Hello</body></html>",
        }),
      },
    );

    expect(result.stored).toBe(1);
    expect(result.skipped).toBe(0);
    expect(result.errors).toBe(0);
  });
});
