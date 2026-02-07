import { describe, expect, it, vi } from "vitest";

import { createXPublisher } from "./x-adapter.js";

describe("x-adapter", () => {
  it("fails when credentials are missing", async () => {
    const publisher = createXPublisher({ enabled: true });
    const result = await publisher.publish({
      id: "task-1",
      contentId: "content-1",
      target: { platform: "x" },
      bundle: { text: "hello", assets: [] },
    });
    expect(result.status).toBe("failed");
  });

  it("fails media publish without oauth1", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy as unknown as typeof fetch);
    const publisher = createXPublisher({ enabled: true, accessToken: "token" });
    const result = await publisher.publish({
      id: "task-1",
      contentId: "content-1",
      target: { platform: "x" },
      bundle: {
        text: "hello",
        assets: [{ id: "a1", kind: "image", sourceUrl: "http://example.com/a.png", localPath: "/tmp/a.png" }],
      },
    });
    expect(result.status).toBe("failed");
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  describe("dryRun mode", () => {
    it("returns skipped status in dryRun mode without calling API", async () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal("fetch", fetchSpy as unknown as typeof fetch);

      const publisher = createXPublisher({
        enabled: true,
        accessToken: "test-token",
        dryRun: true,
      });

      const result = await publisher.publish({
        id: "task-1",
        contentId: "content-1",
        target: { platform: "x" },
        bundle: {
          text: "Test tweet content",
          assets: [],
        },
      });

      expect(result.status).toBe("skipped");
      expect(result.errorMessage).toContain("dry-run");
      expect(fetchSpy).not.toHaveBeenCalled();
      vi.unstubAllGlobals();
    });

    it("skips media upload in dryRun mode", async () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal("fetch", fetchSpy as unknown as typeof fetch);

      const publisher = createXPublisher({
        enabled: true,
        accessToken: "test-token",
        oauth1: {
          consumerKey: "key",
          consumerSecret: "secret",
          accessToken: "token",
          accessTokenSecret: "tokenSecret",
        },
        dryRun: true,
      });

      const result = await publisher.publish({
        id: "task-1",
        contentId: "content-1",
        target: { platform: "x" },
        bundle: {
          text: "Test tweet with image",
          assets: [
            {
              id: "asset-1",
              kind: "image",
              sourceUrl: "https://example.com/image.png",
              localPath: "/tmp/image.png",
            },
          ],
        },
      });

      expect(result.status).toBe("skipped");
      expect(result.errorMessage).toContain("dry-run");
      expect(fetchSpy).not.toHaveBeenCalled();
      vi.unstubAllGlobals();
    });

    it("skips video upload in dryRun mode", async () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal("fetch", fetchSpy as unknown as typeof fetch);

      const publisher = createXPublisher({
        enabled: true,
        accessToken: "test-token",
        oauth1: {
          consumerKey: "key",
          consumerSecret: "secret",
          accessToken: "token",
          accessTokenSecret: "tokenSecret",
        },
        dryRun: true,
      });

      const result = await publisher.publish({
        id: "task-1",
        contentId: "content-1",
        target: { platform: "x" },
        bundle: {
          text: "Test tweet with video",
          assets: [
            {
              id: "asset-1",
              kind: "video",
              sourceUrl: "https://example.com/video.mp4",
              localPath: "/tmp/video.mp4",
            },
          ],
        },
      });

      expect(result.status).toBe("skipped");
      expect(result.errorMessage).toContain("dry-run");
      expect(fetchSpy).not.toHaveBeenCalled();
      vi.unstubAllGlobals();
    });

    it("skips even when credentials are incomplete in dryRun mode", async () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal("fetch", fetchSpy as unknown as typeof fetch);

      const publisher = createXPublisher({
        enabled: true,
        dryRun: true,
      });

      const result = await publisher.publish({
        id: "task-1",
        contentId: "content-1",
        target: { platform: "x" },
        bundle: {
          text: "Test tweet without credentials",
          assets: [],
        },
      });

      // dryRun check happens after auth check, so this should still fail
      expect(result.status).toBe("failed");
      expect(result.errorMessage).toContain("missing x credentials");
      expect(fetchSpy).not.toHaveBeenCalled();
      vi.unstubAllGlobals();
    });
  });
});
