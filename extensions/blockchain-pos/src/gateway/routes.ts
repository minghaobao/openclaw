import type { PluginRuntime } from 'openclaw/plugin-sdk';

/**
 * 注册区块链Gateway HTTP路由
 */
export function registerBlockchainRoutes(runtime: PluginRuntime): void {
  const logger = runtime.logger;

  // ========== 节点状态端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/status',
    handler: async (req, res) => {
      try {
        // TODO: 在阶段3-4实现
        res.json({
          status: 'development',
          message: '功能开发中',
          docker: {
            running: false,
            health: 'unknown'
          },
          blockchain: {
            blockNumber: 0,
            chainId: runtime.config.blockchain?.chainId || 18789
          },
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`查询节点状态失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 质押信息端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/stake',
    handler: async (req, res) => {
      try {
        // TODO: 在阶段4实现
        res.json({
          status: 'development',
          walletAddress: runtime.config.blockchain?.wallet?.address || 'N/A',
          stakedBalance: '0',
          pendingRewards: '0',
          unit: 'ETH',
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`查询质押信息失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 质押操作端点 ==========

  runtime.registerHttpRoute?.({
    method: 'POST',
    path: '/api/blockchain/stake',
    handler: async (req, res) => {
      try {
        const { amount } = req.body;

        if (!amount || Number.isNaN(Number(amount))) {
          res.status(400).json({
            error: 'Bad request',
            message: '无效的质押金额'
          });
          return;
        }

        // TODO: 在阶段4实现
        logger.info(`收到质押请求: ${amount} ETH`);

        res.json({
          status: 'development',
          message: '功能开发中',
          amount,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`质押操作失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 领取奖励端点 ==========

  runtime.registerHttpRoute?.({
    method: 'POST',
    path: '/api/blockchain/rewards/claim',
    handler: async (req, res) => {
      try {
        // TODO: 在阶段4实现
        logger.info('收到领取奖励请求');

        res.json({
          status: 'development',
          message: '功能开发中',
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`领取奖励失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 历史记录端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/history',
    handler: async (req, res) => {
      try {
        const limit = Number(req.query.limit) || 10;

        // TODO: 在阶段4实现
        res.json({
          status: 'development',
          records: [],
          limit,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`查询历史记录失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  logger.info('✅ 区块链HTTP路由注册完成');
  logger.info('   - GET  /api/blockchain/status');
  logger.info('   - GET  /api/blockchain/stake');
  logger.info('   - POST /api/blockchain/stake');
  logger.info('   - POST /api/blockchain/rewards/claim');
  logger.info('   - GET  /api/blockchain/history');
}
