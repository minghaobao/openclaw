import { describe, expect, it, vi } from "vitest";

import type { ContentStore } from "@openclaw/content-core";

import type { CrawlerConfig } from "./config.js";
import { runCrawler } from "./pipeline.js";

const createStore = (): ContentStore => ({
  upsertSource: async () => {},
  upsertRawContent: async () => {},
  upsertContent: async () => ({ contentId: "c1", isNew: true }),
  upsertAssets: async () => {},
  linkContentAssets: async () => {},
  recordPublishResult: async () => {},
});

describe("runCrawler renderMode", () => {
  it("uses renderer when source parser.renderMode=playwright", async () => {
    const renderer = vi.fn(async () => ({
      url: "https://example.com/",
      status: 200,
      headers: { "content-type": "text/html" },
      text: "<html><head><title>Hello</title></head><body>world</body></html>",
    }));

    const config: CrawlerConfig = {
      concurrency: 1,
      sources: [
        {
          id: "s1",
          kind: "web",
          urls: ["https://example.com/"],
          parser: { mode: "basic", renderMode: "playwright" },
        },
      ],
    };

    const result = await runCrawler(config, {
      store: createStore(),
      renderer,
      fetcher: async () => {
        throw new Error("fetcher should not be used");
      },
      logger: { info: () => {}, warn: () => {}, error: () => {} },
    });

    expect(renderer).toHaveBeenCalledTimes(1);
    expect(result.fetched).toBe(1);
    expect(result.errors).toBe(0);
  });

  it("treats http >= 400 as an error and skips storing", async () => {
    const store = createStore();
    const upsertRaw = vi.spyOn(store, "upsertRawContent");
    const upsertContent = vi.spyOn(store, "upsertContent");

    const config: CrawlerConfig = {
      concurrency: 1,
      sources: [{ id: "s2", kind: "web", urls: ["https://example.com/"], parser: { mode: "basic" } }],
    };

    const result = await runCrawler(config, {
      store,
      fetcher: async () => ({
        url: "https://example.com/",
        status: 403,
        headers: {},
        text: "<html><body>forbidden</body></html>",
      }),
      logger: { info: () => {}, warn: () => {}, error: () => {} },
    });

    expect(result.errors).toBe(1);
    expect(upsertRaw).not.toHaveBeenCalled();
    expect(upsertContent).not.toHaveBeenCalled();
  });
});
