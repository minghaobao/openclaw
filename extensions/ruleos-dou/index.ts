import type { OpenClawPluginApi } from 'openclaw/plugin-sdk';
import { createDouApiClient } from './src/client/api-client.js';
import { registerDouCommands } from './src/cli/commands.js';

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

  // 创建 API 客户端
  const client = createDouApiClient(config);

  // 注册 CLI 命令
  api.registerCli((ctx) => {
    registerDouCommands(ctx.program, config, client, logger);
  }, { commands: ['dou'] });

  logger.info('✅ DOU CLI 命令已注册');
  logger.info(`📡 API URL: ${config.apiBaseUrl}`);
  logger.info(`⛓️  Chain ID: ${config.chainId}`);
}

// 导出类型供外部使用
export * from './src/types.js';
export * from './src/config-schema.js';
