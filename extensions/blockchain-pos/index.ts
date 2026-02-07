import type {
  OpenClawPluginApi,
  PluginRuntime,
  OpenClawConfig
} from 'openclaw/plugin-sdk';
import { BlockchainConfigSchema } from './src/config-schema.js';
import { registerBlockchainCommands } from './src/cli/commands.js';
import { registerBlockchainRoutes } from './src/gateway/routes.js';

/**
 * 区块链POS节点插件入口
 */
export function activate(runtime: PluginRuntime): OpenClawPluginApi {
  const logger = runtime.logger;

  logger.info('🔗 区块链POS节点扩展正在加载...');

  return {
    // 配置Schema
    configSchema: BlockchainConfigSchema,

    // CLI命令注册
    cli: {
      register: (program) => {
        registerBlockchainCommands(program, runtime.config, logger);
        logger.info('✅ 区块链CLI命令已注册');
      }
    },

    // Gateway HTTP路由注册
    gateway: {
      register: () => {
        registerBlockchainRoutes(runtime);
        logger.info('✅ 区块链HTTP路由已注册');
      }
    },

    // 生命周期钩子
    onLoad: async () => {
      logger.info('🚀 区块链扩展已加载');

      const config = runtime.config.blockchain;
      if (config?.enabled) {
        logger.info(`📡 RPC端点: ${config.rpcUrl}`);
        logger.info(`⛓️  链ID: ${config.chainId}`);
      } else {
        logger.warn('⚠️  区块链节点未启用,请在配置中设置 blockchain.enabled = true');
      }
    },

    onUnload: async () => {
      logger.info('👋 区块链扩展已卸载');
    }
  };
}

// 导出类型供外部使用
export * from './src/types.js';
export * from './src/config-schema.js';
