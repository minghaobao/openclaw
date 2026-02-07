import { describe, expect, it } from "vitest";

import {
  attachContentFingerprint,
  createAssetFingerprint,
  createContentFingerprint,
  createStableHash,
} from "./hash.js";

describe("content-core hash", () => {
  it("creates stable hash for identical inputs", () => {
    const first = createStableHash(["a", "b", "c"]);
    const second = createStableHash(["a", "b", "c"]);
    expect(first).toBe(second);
  });

  it("creates asset fingerprint from relevant fields", () => {
    const fingerprint = createAssetFingerprint({
      id: "asset-1",
      kind: "image",
      sourceUrl: "https://example.com/img.png",
      mimeType: "image/png",
      sizeBytes: 1200,
    });
    const changed = createAssetFingerprint({
      id: "asset-1",
      kind: "image",
      sourceUrl: "https://example.com/img.png",
      mimeType: "image/png",
      sizeBytes: 2200,
    });
    expect(fingerprint).not.toBe(changed);
  });

  it("creates content fingerprint independent of asset order", () => {
    const base = {
      sourceId: "x",
      url: "https://example.com/post",
      title: "Hello",
      text: "World",
      bundle: {
        text: "Bundle",
        assets: [
          { id: "asset-a", kind: "image", sourceUrl: "https://example.com/a.png" },
          { id: "asset-b", kind: "video", sourceUrl: "https://example.com/b.mp4" },
        ],
      },
    };
    const first = createContentFingerprint(base);
    const second = createContentFingerprint({
      ...base,
      bundle: {
        text: "Bundle",
        assets: [
          { id: "asset-b", kind: "video", sourceUrl: "https://example.com/b.mp4" },
          { id: "asset-a", kind: "image", sourceUrl: "https://example.com/a.png" },
        ],
      },
    });
    expect(first).toBe(second);
  });

  it("attaches fingerprint and id", () => {
    const content = attachContentFingerprint({
      sourceId: "wikipedia",
      url: "https://example.com/wiki",
      title: "Page",
      text: "Content",
      bundle: { text: "Content", assets: [] },
    });
    expect(content.id).toBe(content.fingerprint);
  });

  it("respects dedupe fields", () => {
    const base = {
      sourceId: "x",
      url: "https://example.com/post",
      title: "Hello",
      text: "World",
      bundle: { text: "World", assets: [] },
      tags: ["tag-a"],
    };
    const onlyTitle = createContentFingerprint(base, { fields: ["title"] });
    const changedUrl = createContentFingerprint({ ...base, url: "https://example.com/other" }, { fields: ["title"] });
    const changedTitle = createContentFingerprint({ ...base, title: "Hello!" }, { fields: ["title"] });
    expect(changedUrl).toBe(onlyTitle);
    expect(changedTitle).not.toBe(onlyTitle);
  });
});
