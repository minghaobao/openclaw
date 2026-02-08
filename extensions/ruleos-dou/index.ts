import type { OpenClawPluginApi } from 'openclaw/plugin-sdk';
import { Wallet } from 'ethers';
import { createDouApiClient } from './src/client/api-client.js';
import { registerDouCommands } from './src/cli/commands.js';
import { createRuleosDouAgentTools } from './src/tools/agent-tools.js';
import { createAuthManager } from './src/auth/index.js';
import type { AuthManager } from './src/auth/index.js';

/**
 * RuleOS DOU 扩展插件入口
 */
export function activate(api: OpenClawPluginApi) {
  const logger = api.logger;

  logger.info('🌐 RuleOS DOU 扩展正在加载...');

  // 获取配置
  const config = (api.pluginConfig as any) ?? {
    enabled: true,
    apiBaseUrl: 'https://dou-testnet.ruleos.com',
    chainId: 801,
    monitorIntervalMs: 60000,
  };

  if (config.enabled === false) {
    logger.warn('⚠️  RuleOS DOU 未启用');
    return;
  }

  // 创建认证管理器与钱包（如果有钱包配置）
  let authManager: AuthManager | undefined;
  let wallet: Wallet | undefined;
  if (config.walletPrivateKey) {
    try {
      wallet = new Wallet(config.walletPrivateKey);
      authManager = createAuthManager(wallet, {
        chainId: config.chainId,
        ttlSeconds: config.authTtlSeconds ?? 3600,
      });
    } catch (error) {
      logger.warn(`🔐 认证管理器创建失败: ${error}`);
    }
  }

  // 创建 API 客户端（带认证支持）
  const client = createDouApiClient(config, authManager);

  // 注册 CLI 命令
  api.registerCli((ctx) => {
    registerDouCommands(ctx.program, config, client, logger);
  }, { commands: ['dou'] });

  // 注册 agent 工具，供对话助手调用（传入 wallet 以支持创建 DOU）
  const agentTools = createRuleosDouAgentTools(config, client, { wallet });
  for (const tool of agentTools) {
    api.registerTool(tool);
  }

  logger.info('✅ DOU CLI 命令已注册');
  logger.info('✅ DOU Agent 工具已注册（8 个工具）:');
  logger.info('   - ruleos_dou_create_project (创建 DOU 项目)');
  logger.info('   - ruleos_dou_list_projects (列出 DOU 项目)');
  logger.info('   - ruleos_dou_get_info (查询 DOU 详情)');
  logger.info('   - ruleos_dou_list_tokens (列出 Token)');
  logger.info('   - ruleos_dou_wallet_info (查询钱包信息)');
  logger.info('   - ruleos_dou_wallet_list (列出钱包)');
  logger.info('   - ruleos_dou_wallet_balance (查询余额)');
  logger.info('   - ruleos_dou_request_faucet (申请测试币)');
  logger.info(`📡 API URL: ${config.apiBaseUrl}`);
  logger.info(`⛓️  Chain ID: ${config.chainId}`);
}

// 导出类型供外部使用
export * from './src/types.js';
export * from './src/config-schema.js';
export * from './src/errors.js';
export * from './src/auth/index.js';
export * from './src/faucet/index.js';
