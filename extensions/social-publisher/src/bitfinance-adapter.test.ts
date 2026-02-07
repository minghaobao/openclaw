import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { createBitFinancePublisher } from "./bitfinance-adapter.js";
import type { PublishTask } from "@openclaw/content-core";

describe("BitFinance Publisher", () => {
  let fetchMock: any;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Configuration", () => {
    it("should skip publishing when disabled", async () => {
      const publisher = createBitFinancePublisher({
        enabled: false,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "test-token",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Test content" },
        metadata: {},
      };

      const result = await publisher.publish(task);

      expect(result.status).toBe("skipped");
      expect(result.errorMessage).toContain("disabled");
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("should skip publishing in dryRun mode", async () => {
      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: true,
        apiUrl: "http://localhost:3000",
        authToken: "test-token",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Test content with title\n\nBody content here." },
        metadata: {},
      };

      const result = await publisher.publish(task);

      expect(result.status).toBe("skipped");
      expect(result.errorMessage).toContain("dry-run");
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("Content Publishing", () => {
    it("should publish content with all fields", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 123 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: {
          text: "Amazing DeFi Protocol Launch\n\nA new DeFi protocol has been launched on Ethereum, offering innovative yield farming strategies.",
        },
        metadata: {
          category: "DeFi",
          tags: ["ethereum", "yield-farming"],
          url: "https://example.com/article",
          sourceType: "RSS",
          sourceAccount: "CoinDesk",
        },
      };

      const result = await publisher.publish(task);

      expect(result.status).toBe("success");
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:3000/api/web3-news",
        expect.objectContaining({
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: expect.any(String),
        })
      );

      const requestBody = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(requestBody.title).toBe("Amazing DeFi Protocol Launch");
      expect(requestBody.content).toContain("new DeFi protocol");
      expect(requestBody.summary).toBeDefined();
      expect(requestBody.category).toBe("DeFi");
      expect(requestBody.tags).toEqual(["ethereum", "yield-farming"]);
      expect(requestBody.sourceType).toBe("RSS");
      expect(requestBody.sourceAccount).toBe("CoinDesk");
    });

    it("should extract title from text", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 123 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Bitcoin Reaches New High\n\nBitcoin price surged today." },
        metadata: {},
      };

      await publisher.publish(task);

      const requestBody = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(requestBody.title).toBe("Bitcoin Reaches New High");
    });

    it("should extract summary from text", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 123 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const longContent = "A".repeat(500);
      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: `Title\n\n${longContent}` },
        metadata: {},
      };

      await publisher.publish(task);

      const requestBody = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(requestBody.summary).toBeDefined();
      expect(requestBody.summary.length).toBeLessThanOrEqual(304); // 300 + "..."
    });

    it("should use metadata category and tags", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 123 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {
          category: "NFT",
          tags: ["art", "marketplace"],
        },
      };

      await publisher.publish(task);

      const requestBody = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(requestBody.category).toBe("NFT");
      expect(requestBody.tags).toEqual(["art", "marketplace"]);
    });

    it("should set default values for missing fields", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 123 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Simple content without title separator" },
        metadata: {},
      };

      await publisher.publish(task);

      const requestBody = JSON.parse(fetchMock.mock.calls[0][1].body);
      expect(requestBody.title).toBeDefined();
      expect(requestBody.content).toBeDefined();
      expect(requestBody.summary).toBeDefined();
      expect(requestBody.category).toBe("General");
      expect(requestBody.tags).toEqual([]);
      expect(requestBody.sourceType).toBe("website");
      expect(requestBody.sourceAccount).toBe("Content-Ops");
    });
  });

  describe("API Integration", () => {
    it("should send POST request to correct endpoint", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 123 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      await publisher.publish(task);

      expect(fetchMock).toHaveBeenCalledWith(
        "http://localhost:3000/api/web3-news",
        expect.any(Object)
      );
    });

    it("should include Authorization header when authToken provided", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 123 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "secret-token-123",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      await publisher.publish(task);

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: "Bearer secret-token-123",
          }),
        })
      );
    });

    it("should handle API success response", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { id: 456 } }),
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      const result = await publisher.publish(task);

      expect(result.status).toBe("success");
      expect(result.remoteId).toBe(456);
    });

    it("should handle API error response", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 400,
        text: async () => "Invalid data",
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      const result = await publisher.publish(task);

      expect(result.status).toBe("failed");
      expect(result.errorMessage).toContain("400");
    });

    it("should handle network errors", async () => {
      fetchMock.mockRejectedValue(new Error("Network error"));

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      const result = await publisher.publish(task);

      expect(result.status).toBe("failed");
      expect(result.errorMessage).toContain("Network error");
    });
  });

  describe("Error Handling", () => {
    it("should return failed status on API error", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => "Server error",
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      const result = await publisher.publish(task);

      expect(result.status).toBe("failed");
    });

    it("should include error message in result", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 403,
        text: async () => "Unauthorized",
      });

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      const result = await publisher.publish(task);

      expect(result.errorMessage).toBeDefined();
      expect(result.errorMessage).toContain("403");
    });

    it("should log errors to console", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      fetchMock.mockRejectedValue(new Error("Connection refused"));

      const publisher = createBitFinancePublisher({
        enabled: true,
        dryRun: false,
        apiUrl: "http://localhost:3000",
        authToken: "",
      });

      const task: PublishTask = {
        id: "test-1",
        contentId: "content-1",
        bundle: { text: "Title\n\nContent" },
        metadata: {},
      };

      await publisher.publish(task);

      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });
  });
});
