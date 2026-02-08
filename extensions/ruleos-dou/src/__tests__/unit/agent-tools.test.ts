/**
 * Unit tests for agent-tools
 * Tests parameter validation, error handling, and tool execution
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createRuleosDouAgentTools } from "../../tools/agent-tools.js";
import type { DouApiClient } from "../../client/api-client.js";
import type { DouConfig } from "../../types.js";

// Mock implementations
const mockConfig: DouConfig = {
  enabled: true,
  apiBaseUrl: "https://test.example.com",
  chainId: 801,
};

const mockLogger = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn(),
};

const mockClient: DouApiClient = {
  listOrganizations: vi.fn(),
  getDOUDetail: vi.fn(),
  listTokens: vi.fn(),
  getTokenDetail: vi.fn(),
  getTokenVolume: vi.fn(),
  listDOUTokens: vi.fn(),
  getKlineHistory: vi.fn(),
  getOrganizationConfig: vi.fn(),
  launchPre: vi.fn(),
  launchPost: vi.fn(),
} as any;

describe("agent-tools", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("parameter validation", () => {
    it("should reject invalid token symbols in createDouProjectTool", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const createTool = tools.find((t) => t.name === "ruleos_dou_create_project");

      expect(createTool).toBeDefined();

      // Test symbol too short
      let result = await createTool!.execute("test-id", {
        name: "Test DOU",
        symbol: "A", // Too short (min 2)
      });
      expect(result.content[0].text).toContain("Token 符号必须为 2-10 位字母数字");

      // Test symbol too long
      result = await createTool!.execute("test-id", {
        name: "Test DOU",
        symbol: "VERYLONGSYMBOL", // Too long (max 10)
      });
      expect(result.content[0].text).toContain("Token 符号必须为 2-10 位字母数字");

      // Test symbol with invalid characters
      result = await createTool!.execute("test-id", {
        name: "Test DOU",
        symbol: "TST-",
      });
      expect(result.content[0].text).toContain("Token 符号必须为 2-10 位字母数字");
    });

    it("should reject DOU names that are too long in createDouProjectTool", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const createTool = tools.find((t) => t.name === "ruleos_dou_create_project");

      expect(createTool).toBeDefined();

      const longName = "A".repeat(101);
      const result = await createTool!.execute("test-id", {
        name: longName,
        symbol: "TST",
      });

      expect(result.content[0].text).toContain("DOU 名称不能为空且长度不超过 100 字符");
    });

    it("should reject invalid amounts in createDouProjectTool", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const createTool = tools.find((t) => t.name === "ruleos_dou_create_project");

      expect(createTool).toBeDefined();

      // Test amount out of range
      let result = await createTool!.execute("test-id", {
        name: "Test DOU",
        symbol: "TST",
        amount: "150", // Over 100 ETH limit
      });
      expect(result.content[0].text).toContain("金额必须在 0.01-100 ETH 之间");

      // Test invalid number
      result = await createTool!.execute("test-id", {
        name: "Test DOU",
        symbol: "TST",
        amount: "not-a-number",
      });
      expect(result.content[0].text).toContain("金额必须在 0.01-100 ETH 之间");
    });
  });

  describe("create tool without wallet", () => {
    it("should return instructions when no wallet and valid params", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const createTool = tools.find((t) => t.name === "ruleos_dou_create_project");
      expect(createTool).toBeDefined();

      const result = await createTool!.execute("test-id", {
        name: "ClawDAO",
        symbol: "CLW",
      });
      expect(result.content[0].text).toContain("创建 DOU 需要服务器配置钱包");
      expect(result.details).toMatchObject({ name: "ClawDAO", symbol: "CLW", configured: false });
    });

    it("should not throw when options omitted in createDouProjectTool", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const createTool = tools.find((t) => t.name === "ruleos_dou_create_project");
      expect(createTool).toBeDefined();
      await expect(
        createTool!.execute("test-id", { name: "Test", symbol: "A" }),
      ).resolves.toBeDefined();
    });
  });

  describe("tool count and naming", () => {
    it("should create the 8 agent tools (create, list, get_info, list_tokens, wallet_info, wallet_list, wallet_balance, request_faucet)", () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);

      expect(tools).toHaveLength(8);

      const toolNames = tools.map((t) => t.name).sort();
      const expectedNames = [
        "ruleos_dou_create_project",
        "ruleos_dou_get_info",
        "ruleos_dou_list_projects",
        "ruleos_dou_list_tokens",
        "ruleos_dou_request_faucet",
        "ruleos_dou_wallet_balance",
        "ruleos_dou_wallet_info",
        "ruleos_dou_wallet_list",
      ].sort();

      expect(toolNames).toEqual(expectedNames);
    });
  });

  describe("tool response format", () => {
    it("should return standard response format", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);

      // Mock a list operation
      mockClient.listOrganizations = vi.fn().mockResolvedValue([]);

      const listTool = tools.find((t) => t.name === "ruleos_dou_list_projects");
      const result = await listTool!.execute("test-id", {});

      // Check response structure
      expect(result).toHaveProperty("content");
      expect(result).toHaveProperty("details");
      expect(result.content).toBeInstanceOf(Array);
      expect(result.content[0]).toHaveProperty("type", "text");
      expect(result.content[0]).toHaveProperty("text");
    });
  });

  describe("schema validation", () => {
    it("should not use anyOf/oneOf in tool parameter schemas", () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      for (const tool of tools) {
        const params = (tool as any).parameters;
        if (params) {
          const paramsJson = JSON.stringify(params);
          expect(paramsJson).not.toContain("anyOf");
          expect(paramsJson).not.toContain("oneOf");
        }
      }
    });
  });

  describe("wallet tools", () => {
    it("should have wallet_list tool that returns empty list when no wallets", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const listTool = tools.find((t) => t.name === "ruleos_dou_wallet_list");

      expect(listTool).toBeDefined();

      const result = await listTool!.execute("test-id", {});
      expect(result.content[0].text).toContain("Keystore");
    });

    it("should have wallet_balance tool that validates address", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const balanceTool = tools.find((t) => t.name === "ruleos_dou_wallet_balance");

      expect(balanceTool).toBeDefined();

      // Test with invalid address
      let result = await balanceTool!.execute("test-id", {
        address: "invalid-address",
      });
      expect(result.content[0].text).toContain("无效的地址格式");

      // Test with missing address
      result = await balanceTool!.execute("test-id", {});
      expect(result.content[0].text).toContain("请提供钱包地址");
    });

    it("should have request_faucet tool that validates address", async () => {
      const tools = createRuleosDouAgentTools(mockConfig, mockClient);
      const faucetTool = tools.find((t) => t.name === "ruleos_dou_request_faucet");

      expect(faucetTool).toBeDefined();

      // Test with invalid address
      let result = await faucetTool!.execute("test-id", {
        address: "not-an-address",
      });
      expect(result.content[0].text).toContain("无效的地址格式");

      // Test with missing address
      result = await faucetTool!.execute("test-id", {});
      expect(result.content[0].text).toContain("请提供钱包地址");
    });
  });
});
