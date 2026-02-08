/**
 * RuleOS DOU agent tools: expose DOU/organization listing and info to the chat assistant.
 * Use plain JSON Schema (no TypeBox) so the plugin does not load @sinclair/typebox and
 * cannot override the gateway's typebox, which would break connect params validation.
 */
import { Wallet, JsonRpcProvider, parseEther, isAddress } from "ethers";
import type { DouApiClient } from "../client/api-client.js";
import type { DouConfig } from "../types.js";
import { buildSignMessage, computeExpireTime } from "../auth/signer.js";

function listDouProjectsSchema() {
  return {
    type: "object",
    properties: {
      page: { type: "number" },
      size: { type: "number" },
    },
    additionalProperties: false,
  };
}

function getDouInfoSchema() {
  return {
    type: "object",
    properties: {
      code: { type: "string" },
    },
    required: ["code"],
    additionalProperties: false,
  };
}

function listTokensSchema() {
  return {
    type: "object",
    properties: {
      page: { type: "number" },
      limit: { type: "number" },
    },
    additionalProperties: false,
  };
}

function createProjectSchema() {
  return {
    type: "object",
    properties: {
      name: { type: "string" },
      symbol: { type: "string" },
      amount: { type: "string" },
    },
    required: ["name", "symbol"],
    additionalProperties: false,
  };
}

function walletListSchema() {
  return {
    type: "object",
    properties: {},
    additionalProperties: false,
  };
}

function walletBalanceSchema() {
  return {
    type: "object",
    properties: {
      address: { type: "string" },
    },
    required: ["address"],
    additionalProperties: false,
  };
}

function requestFaucetSchema() {
  return {
    type: "object",
    properties: {
      address: { type: "string" },
    },
    required: ["address"],
    additionalProperties: false,
  };
}

export type CreateDouAgentToolsOptions = {
  /** Wallet used to sign and pay for DOU creation (optional; if missing, create tool returns instructions) */
  wallet?: Wallet;
};

export function createRuleosDouAgentTools(
  config: DouConfig,
  client: DouApiClient,
  options?: CreateDouAgentToolsOptions,
) {
  const chainId = config.chainId ?? 801;
  const wallet = options?.wallet;

  const listDouProjectsTool = {
    name: "ruleos_dou_list_projects",
    description:
      "List existing DOU projects only. Call only when user explicitly asks to list/show DOU 项目 (列出、看看有哪些). Never call this when user wants to CREATE a DOU (创建、新建、建立一个 DOU) - use ruleos_dou_create_project for that.",
    parameters: listDouProjectsSchema(),
    async execute(_id: string, params: Record<string, unknown>) {
      const page = typeof params.page === "number" && params.page >= 1 ? params.page : 1;
      const size = typeof params.size === "number" && params.size >= 1 && params.size <= 50 ? params.size : 10;
      const list = await client.listOrganizations({ chainId, page, size });
      const summary = list.map((o) => ({
        id: o.id,
        name: o.name,
        code: o.code,
        tokenStatus: o.tokenLaunchInfo?.status,
        token: o.tokenLaunchInfo?.token,
      }));
      const text =
        list.length === 0
          ? `DOU 项目列表为空（第 ${page} 页）。`
          : `DOU 项目列表（第 ${page} 页，共 ${list.length} 条）：\n${summary.map((s) => `- ${s.name} (code: ${s.code}, id: ${s.id})${s.tokenStatus ? ` [${s.tokenStatus}]` : ""}`).join("\n")}`;
      return {
        content: [{ type: "text" as const, text }],
        details: { page, size, total: list.length, items: summary },
      };
    },
  };

  const getDouInfoTool = {
    name: "ruleos_dou_get_info",
    description:
      "Get details of a DOU project by its code. Use when the user asks for DOU details or 查询 DOU 详情.",
    parameters: getDouInfoSchema(),
    async execute(_id: string, params: Record<string, unknown>) {
      const code = typeof params.code === "string" ? params.code.trim() : "";
      if (!code) {
        return {
          content: [{ type: "text" as const, text: "请提供项目代码（如 LMB0ME7）。您可以先列出 DOU 项目来找到项目代码。" }],
          details: { error: "code_required" },
        };
      }

      try {
        const detail = await client.getDOUDetail(code);

        if (!detail || !detail.name) {
          return {
            content: [{ type: "text" as const, text: `未找到项目代码为 "${code}" 的 DOU。请列出项目列表来查找正确的项目代码。` }],
            details: { error: "not_found", code },
          };
        }

        const text = [
          `DOU: ${detail.name} (${detail.code || code})`,
          `描述: ${detail.description ?? "N/A"}`,
          detail.tokenName ? `Token: ${detail.tokenName} (${detail.tokenSymbol || "N/A"}) @ ${detail.tokenAddress || "N/A"}` : null,
          `成员数: ${detail.memberCount ?? "N/A"}`,
          detail.proposalCount !== undefined ? `提案数: ${detail.proposalCount}` : null,
          detail.questCount !== undefined ? `任务数: ${detail.questCount}` : null,
        ]
          .filter(Boolean)
          .join("\n");

        return {
          content: [{ type: "text" as const, text }],
          details: detail,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text" as const, text: `查询项目 "${code}" 失败：${msg}。请列出项目列表来找到正确的项目代码。` }],
          details: { error: msg, code },
        };
      }
    },
  };

  const listTokensTool = {
    name: "ruleos_dou_list_tokens",
    description:
      "List tokens on RuleOS DOU platform. Use when the user asks to list tokens or 列出 Token.",
    parameters: listTokensSchema(),
    async execute(_id: string, params: Record<string, unknown>) {
      const page = typeof params.page === "number" && params.page >= 1 ? params.page : 1;
      const limit = typeof params.limit === "number" && params.limit >= 1 && params.limit <= 20 ? params.limit : 10;
      const result = await client.listTokens({ page, limit });
      const lines = result.items.map(
        (t) =>
          `- ${t.name} (${t.symbol}) 价格=${t.price} 市值=${t.marketCap} 流动性=${t.liquidity} 地址=${t.tokenAddress}`,
      );
      const text =
        result.items.length === 0
          ? `Token 列表为空（第 ${page} 页）。`
          : `Token 列表（第 ${result.page} 页，共 ${result.total} 个）：\n${lines.join("\n")}`;
      return {
        content: [{ type: "text" as const, text }],
        details: { page: result.page, total: result.total, items: result.items.map((t) => ({ name: t.name, symbol: t.symbol, tokenAddress: t.tokenAddress })) },
      };
    },
  };

  const createProjectTool = {
    name: "ruleos_dou_create_project",
    description:
      "CREATE a new DOU (创建/新建 DOU). ALWAYS call this tool when the user asks to create/make/deploy a DOU, even if previous attempts failed. Example: \"创建一个叫 ClawDAO 的 DOU，符号是 CLW\" or \"create a DOU named X with symbol Y\". Inputs: name (DOU name), symbol (2-10 chars). Never respond with generic messages - always invoke this tool for creation requests.",
    parameters: createProjectSchema(),
    async execute(_id: string, params: Record<string, unknown>) {
      const name = typeof params.name === "string" ? params.name.trim() : "";
      const symbol = typeof params.symbol === "string" ? params.symbol.trim().toUpperCase() : "";
      const amountStr = typeof params.amount === "string" ? params.amount.trim() : "10";

      if (!name || name.length > 100) {
        return {
          content: [{ type: "text" as const, text: "DOU 名称不能为空且长度不超过 100 字符。" }],
          details: { error: "invalid_name" },
        };
      }
      const symbolRe = /^[A-Za-z0-9]{2,10}$/;
      if (!symbolRe.test(symbol)) {
        return {
          content: [{ type: "text" as const, text: "Token 符号必须为 2-10 位字母数字（例如 CLW、CLAW）。" }],
          details: { error: "invalid_symbol" },
        };
      }
      const amountNum = Number.parseFloat(amountStr);
      if (Number.isNaN(amountNum) || amountNum < 0.01 || amountNum > 100) {
        return {
          content: [{ type: "text" as const, text: "金额必须在 0.01-100 ETH 之间（不填则默认 10 ETH）。" }],
          details: { error: "invalid_amount" },
        };
      }

      if (!wallet || !config.rpcUrl) {
        const text =
          "创建 DOU 需要服务器配置钱包。请配置 ruleos-dou 的 walletPrivateKey 和 rpcUrl 后重试，或使用 CLI：openclaw dou create-dou --name \"ClawDAO\" --symbol CLW，或访问 https://dou-testnet.ruleos.com/deploy 在网页创建。\n您要创建的 DOU：名称 " +
          name +
          "，符号 " +
          symbol +
          "。";
        return {
          content: [{ type: "text" as const, text }],
          details: { name, symbol, configured: false },
        };
      }

      try {
        const rpcUrl = config.rpcUrl || "https://rpc-testnet.ruleos.com";
        const provider = new JsonRpcProvider(rpcUrl);
        const connectedWallet = wallet.connect(provider);
        const expireTime = computeExpireTime(config.authTtlSeconds ?? 3600);
        const message = buildSignMessage({
          chainId,
          address: connectedWallet.address,
          expireTime,
        });
        const signature = await connectedWallet.signMessage(message);

        // 构建认证 headers（地址必须是小写！）
        const addressLower = connectedWallet.address.toLowerCase();
        const authPayload = JSON.stringify({
          type: "Wallet",
          token: "",
          chainId,
          address: addressLower,
          expireTime,
          signature,
        });

        const apiBaseUrl = config.apiBaseUrl || "https://dou-testnet.ruleos.com";
        const launchPreUrl = `${apiBaseUrl}/api/v1/organization/token/launch/pre`;

        const preResponse = await fetch(launchPreUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            chainId: String(chainId),
            token: authPayload,
            admin: authPayload,
            "Referer": `${apiBaseUrl}/deploy`,
            locale: "zh_CN",
          },
          body: JSON.stringify({
            tokenName: name,
            tokenSymbol: symbol,
            chainId,
            walletAddress: addressLower,
            address: addressLower,
          }),
        });

        if (!preResponse.ok) {
          const errorText = await preResponse.text();
          throw new Error(`launch/pre API 失败 (${preResponse.status}): ${errorText.slice(0, 200)}`);
        }

        const preResult = (await preResponse.json()) as any;

        // API 返回的数据在 data 字段中
        if (!preResult.status || !preResult.data?.receiveAddress) {
          throw new Error(`launch/pre 失败: ${preResult.msg || "未返回接收地址"}`);
        }

        const receiveAddress = preResult.data.receiveAddress;

        const valueWei = parseEther(amountStr);
        const tx = await connectedWallet.sendTransaction({
          to: receiveAddress,
          value: valueWei,
        });
        const receipt = await tx.wait();
        const payHash = receipt?.hash ?? tx.hash;

        const launchPostUrl = `${apiBaseUrl}/api/v1/organization/token/launch`;
        const postResponse = await fetch(launchPostUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            chainId: String(chainId),
            token: authPayload,
            admin: authPayload,
            "Referer": `${apiBaseUrl}/deploy`,
            locale: "zh_CN",
          },
          body: JSON.stringify({
            receiveAddress,
            payHash,
            chainId,
            ticker: symbol,
            douNetEnabled: false,
            douNetId: 0,
            swapInTokenType: "NATIVE",
            competitionId: 0,
            postId: 0,
          }),
        });

        if (!postResponse.ok) {
          const errorText = await postResponse.text();
          throw new Error(`launch/post API 失败 (${postResponse.status}): ${errorText.slice(0, 200)}`);
        }

        const postResult = (await postResponse.json()) as any;
        if (!postResult.status) {
          throw new Error(`launch/post 失败: ${postResult.msg || "未知错误"}`);
        }

        const text =
          "DOU 创建已提交。名称：" +
          name +
          "，符号：" +
          symbol +
          "。交易哈希：" +
          payHash +
          "。后台处理需几分钟，请稍后在 DOU 列表中查看。";
        return {
          content: [{ type: "text" as const, text }],
          details: { name, symbol, payHash, receiveAddress },
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text" as const, text: "创建 DOU 失败：" + msg }],
          details: { error: msg },
        };
      }
    },
  };

  /**
   * 钱包信息查询工具
   */
  const getWalletInfoTool = {
    name: "ruleos_dou_wallet_info",
    description:
      "Get wallet information including address and balance. Use when user asks for wallet info or 查询钱包信息.",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    async execute(_id: string, _params: Record<string, unknown>) {
      if (!wallet || !config.rpcUrl) {
        return {
          content: [{ type: "text" as const, text: "钱包未配置。请在 OpenClaw 配置中设置 walletPrivateKey 和 rpcUrl。" }],
          details: { configured: false },
        };
      }

      try {
        const rpcUrl = config.rpcUrl || "https://rpc-testnet.ruleos.com";
        const provider = new JsonRpcProvider(rpcUrl);
        const address = wallet.address;
        const balance = await provider.getBalance(address);
        const blockNumber = await provider.getBlockNumber();

        const balanceEth = (Number(balance) / 1e18).toFixed(4);

        const text = [
          `💼 钱包信息`,
          `地址: ${address}`,
          `余额: ${balanceEth} ETH`,
          `Chain ID: ${chainId}`,
          `当前区块: ${blockNumber}`,
        ].join("\n");

        return {
          content: [{ type: "text" as const, text }],
          details: { address, balanceEth, chainId, blockNumber },
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text" as const, text: "获取钱包信息失败：" + msg }],
          details: { error: msg },
        };
      }
    },
  };

  /**
   * 钱包列表工具 - 列出 Keystore 中的所有钱包
   */
  const listWalletsTool = {
    name: "ruleos_dou_wallet_list",
    description:
      "List all wallets in the keystore. Use when user asks to list wallets or 列出钱包.",
    parameters: walletListSchema(),
    async execute(_id: string, _params: Record<string, unknown>) {
      try {
        const { listKeystoreWallets } = await import("../wallet/keystore.js");
        const wallets = listKeystoreWallets();

        if (wallets.length === 0) {
          return {
            content: [{ type: "text" as const, text: "Keystore 中没有钱包。您可以通过 OpenClaw 配置钱包或使用 CLI 创建钱包。" }],
            details: { count: 0, wallets: [] },
          };
        }

        const summary = wallets.map((w) => ({
          address: w.address,
          name: w.name,
          isDefault: w.isDefault,
          createdAt: w.createdAt,
        }));

        const text = [
          `📊 钱包列表（共 ${wallets.length} 个）：`,
          wallets
            .map(
              (w) =>
                `- ${w.name} (${w.address})${w.isDefault ? " [默认]" : ""}`
            )
            .join("\n"),
        ].join("\n");

        return {
          content: [{ type: "text" as const, text }],
          details: { count: wallets.length, wallets: summary },
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text" as const, text: "列出钱包失败：" + msg }],
          details: { error: msg },
        };
      }
    },
  };

  /**
   * 余额查询工具 - 查询任意地址的余额
   */
  const getWalletBalanceTool = {
    name: "ruleos_dou_wallet_balance",
    description:
      "Query the balance of any address. Use when user asks for balance or 查询余额.",
    parameters: walletBalanceSchema(),
    async execute(_id: string, params: Record<string, unknown>) {
      const address = typeof params.address === "string" ? params.address.trim() : "";

      if (!address) {
        return {
          content: [{ type: "text" as const, text: "请提供钱包地址。" }],
          details: { error: "address_required" },
        };
      }

      if (!isAddress(address)) {
        return {
          content: [{ type: "text" as const, text: `无效的地址格式: ${address}` }],
          details: { error: "invalid_address", address },
        };
      }

      if (!config.rpcUrl) {
        return {
          content: [{ type: "text" as const, text: "RPC URL 未配置。请在 OpenClaw 配置中设置 rpcUrl。" }],
          details: { configured: false },
        };
      }

      try {
        const rpcUrl = config.rpcUrl || "https://rpc-testnet.ruleos.com";
        const provider = new JsonRpcProvider(rpcUrl);
        const balance = await provider.getBalance(address);
        const balanceEth = (Number(balance) / 1e18).toFixed(8);

        const text = [
          `💰 地址余额`,
          `地址: ${address}`,
          `余额: ${balanceEth} ETH`,
        ].join("\n");

        return {
          content: [{ type: "text" as const, text }],
          details: { address, balanceEth, balanceWei: balance.toString() },
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text" as const, text: `查询余额失败：${msg}` }],
          details: { error: msg, address },
        };
      }
    },
  };

  /**
   * 龙头申请工具 - 申请测试币
   */
  const requestFaucetTool = {
    name: "ruleos_dou_request_faucet",
    description:
      "Request test tokens from the faucet. Use when user asks for test coins or 申请测试币.",
    parameters: requestFaucetSchema(),
    async execute(_id: string, params: Record<string, unknown>) {
      const address = typeof params.address === "string" ? params.address.trim() : "";

      if (!address) {
        return {
          content: [{ type: "text" as const, text: "请提供钱包地址。" }],
          details: { error: "address_required" },
        };
      }

      if (!isAddress(address)) {
        return {
          content: [{ type: "text" as const, text: `无效的地址格式: ${address}` }],
          details: { error: "invalid_address", address },
        };
      }

      if (!config.rpcUrl) {
        return {
          content: [{ type: "text" as const, text: "RPC URL 未配置。请在 OpenClaw 配置中设置 rpcUrl。" }],
          details: { configured: false },
        };
      }

      try {
        const { createFaucetClient } = await import("../faucet/faucet-client.js");
        const faucetBaseUrl = config.faucetUrl || config.apiBaseUrl || "https://dou-testnet.ruleos.com";
        const faucetClient = createFaucetClient({
          baseUrl: faucetBaseUrl,
          chainId,
        });

        const result = await faucetClient.requestTokens({
          address,
          chainId,
        });

        if (!result.success) {
          return {
            content: [{ type: "text" as const, text: `龙头申请失败：${result.message || "未知错误"}` }],
            details: { error: "faucet_failed", address, message: result.message },
          };
        }

        const text = [
          `✅ 龙头申请成功`,
          `地址: ${address}`,
          `交易哈希: ${result.txHash || "N/A"}`,
          `金额: ${result.amount || "N/A"}`,
          `消息: ${result.message || "已提交"}`,
          `请等待交易确认...`,
        ].join("\n");

        return {
          content: [{ type: "text" as const, text }],
          details: { address, txHash: result.txHash, amount: result.amount, message: result.message },
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: "text" as const, text: `龙头申请失败：${msg}` }],
          details: { error: msg, address },
        };
      }
    },
  };

  return [
    createProjectTool,
    listDouProjectsTool,
    getDouInfoTool,
    listTokensTool,
    getWalletInfoTool,
    listWalletsTool,
    getWalletBalanceTool,
    requestFaucetTool,
  ];
}
