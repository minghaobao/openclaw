import type { Command } from 'commander';
import type { OpenClawConfig } from 'openclaw/plugin-sdk';
import { createBlockchainServices } from '../services/index.js';
import type { PluginLogger } from '../shared/logger.js';

/**
 * 注册区块链CLI命令
 */
export function registerBlockchainCommands(
  program: Command,
  config: OpenClawConfig,
  logger: PluginLogger
): void {
  const services = createBlockchainServices(config.blockchain, logger);
  const actorId = 'cli';
  const blockchain = program
    .command('blockchain')
    .description('管理区块链POS节点');

  // ========== 节点控制命令 ==========

  blockchain
    .command('start')
    .description('启动区块链节点容器')
    .action(async () => {
      logger.info('🚀 正在启动区块链节点...');
      try {
        await services.docker.startNode();
        logger.info('✅ 区块链节点已启动');
      } catch (error) {
        logger.error(`❌ 启动失败: ${error}`);
        process.exit(1);
      }
    });

  blockchain
    .command('stop')
    .description('停止区块链节点容器')
    .action(async () => {
      logger.info('🛑 正在停止区块链节点...');
      try {
        await services.docker.stopNode();
        logger.info('✅ 区块链节点已停止');
      } catch (error) {
        logger.error(`❌ 停止失败: ${error}`);
        process.exit(1);
      }
    });

  blockchain
    .command('restart')
    .description('重启区块链节点容器')
    .action(async () => {
      logger.info('🔄 正在重启区块链节点...');
      try {
        await services.docker.restartNode();
        logger.info('✅ 区块链节点已重启');
      } catch (error) {
        logger.error(`❌ 重启失败: ${error}`);
        process.exit(1);
      }
    });

  blockchain
    .command('status')
    .description('查看区块链节点状态')
    .option('--json', '以JSON格式输出')
    .action(async (options) => {
      try {
        const dockerStatus = await services.docker.getNodeStatus();
        let chainInfo: {
          blockNumber: number;
          chainId: number;
          gasPrice?: string;
          peerCount?: number;
        } | null = null;

        try {
          chainInfo = await services.rpc.getBlockchainInfo();
        } catch (error) {
          logger.warn(`RPC状态获取失败: ${String(error)}`);
        }

        if (options.json) {
          console.log(JSON.stringify({
            docker: dockerStatus,
            blockchain: chainInfo
          }, null, 2));
        } else {
          console.log('📊 区块链节点状态');
          console.log('━'.repeat(50));
          console.log(`容器: ${dockerStatus.node.running ? '✅ 运行中' : '❌ 未运行'}`);
          console.log(`健康: ${dockerStatus.node.health}`);
          if (chainInfo) {
            console.log(`区块高度: ${chainInfo.blockNumber}`);
            console.log(`链ID: ${chainInfo.chainId}`);
            if (chainInfo.gasPrice) {
              console.log(`Gas价格: ${chainInfo.gasPrice} gwei`);
            }
            if (typeof chainInfo.peerCount === 'number') {
              console.log(`连接节点: ${chainInfo.peerCount}`);
            }
          } else {
            console.log('区块链状态: RPC不可用');
          }
        }
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 质押管理命令 ==========

  const stake = blockchain
    .command('stake')
    .description('管理质押和奖励');

  stake
    .command('deposit <amount>')
    .description('质押代币 (单位: ETH)')
    .action(async (amount: string) => {
      logger.info(`💰 正在质押 ${amount} ETH...`);
      try {
        const result = await services.staking.deposit(amount);
        if (!result.success) {
          throw new Error(result.error || '质押失败');
        }
        logger.info(`✅ 质押成功: ${result.txHash}`);
      } catch (error) {
        logger.error(`❌ 质押失败: ${error}`);
        process.exit(1);
      }
    });

  stake
    .command('withdraw <amount>')
    .description('取回质押代币 (单位: ETH)')
    .action(async (amount: string) => {
      logger.info(`💸 正在取回 ${amount} ETH...`);
      try {
        const result = await services.staking.withdraw(amount);
        if (!result.success) {
          throw new Error(result.error || '取回失败');
        }
        logger.info(`✅ 取回成功: ${result.txHash}`);
      } catch (error) {
        logger.error(`❌ 取回失败: ${error}`);
        process.exit(1);
      }
    });

  stake
    .command('balance')
    .description('查询质押余额和待领取奖励')
    .option('--json', '以JSON格式输出')
    .action(async (options) => {
      try {
        const info = await services.staking.getStakeInfo();

        if (options.json) {
          console.log(JSON.stringify({
            walletAddress: info.walletAddress,
            stakedBalance: info.stakedBalance,
            pendingRewards: info.pendingRewards,
            unit: info.unit
          }, null, 2));
        } else {
          console.log('💼 质押信息');
          console.log('━'.repeat(50));
          console.log(`钱包地址: ${info.walletAddress}`);
          console.log(`已质押: ${info.stakedBalance} ${info.unit}`);
          console.log(`待领取奖励: ${info.pendingRewards} ${info.unit}`);
        }
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  stake
    .command('claim')
    .description('领取质押奖励')
    .action(async () => {
      logger.info('🎁 正在领取奖励...');
      try {
        const result = await services.staking.claimRewards();
        if (!result.success) {
          throw new Error(result.error || '领取失败');
        }
        logger.info(`✅ 奖励已领取: ${result.txHash}`);
      } catch (error) {
        logger.error(`❌ 领取失败: ${error}`);
        process.exit(1);
      }
    });

  stake
    .command('history')
    .description('查看质押和奖励历史记录')
    .option('--limit <n>', '显示最近N条记录', '10')
    .option('--json', '以JSON格式输出')
    .action(async (options) => {
      try {
        const limit = Number(options.limit) || 10;
        const records = await services.staking.listHistory(limit);

        if (options.json) {
          console.log(JSON.stringify({
            records
          }, null, 2));
        } else {
          console.log('📜 历史记录');
          console.log('━'.repeat(50));
          if (records.length === 0) {
            console.log('暂无记录');
            return;
          }

          for (const record of records) {
            console.log(`${record.createdAt} | ${record.type} | ${record.amount} | ${record.status}`);
          }
        }
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 配置管理命令 ==========

  blockchain
    .command('config')
    .description('查看当前区块链节点配置')
    .option('--json', '以JSON格式输出')
    .action(async (options) => {
      const blockchainConfig = config.blockchain;

      if (options.json) {
        console.log(JSON.stringify(blockchainConfig || {}, null, 2));
      } else {
        console.log('⚙️  区块链节点配置');
        console.log('━'.repeat(50));

        if (!blockchainConfig) {
          console.log('❌ 未找到区块链配置');
          console.log('\n💡 请在 ~/.openclaw/config.json 中添加 blockchain 配置');
          return;
        }

        console.log(`启用状态: ${blockchainConfig.enabled ? '✅' : '❌'}`);
        console.log(`RPC端点: ${blockchainConfig.rpcUrl}`);
        console.log(`链ID: ${blockchainConfig.chainId}`);

        if (blockchainConfig.wallet?.address) {
          console.log(`钱包地址: ${blockchainConfig.wallet.address}`);
        }

        if (blockchainConfig.staking?.contractAddress) {
          console.log(`质押合约: ${blockchainConfig.staking.contractAddress}`);
        }
      }
    });

  // ========== 钱包管理命令 ==========

  const wallet = blockchain
    .command('wallet')
    .description('管理内置钱包');

  wallet
    .command('list')
    .description('列出钱包账户')
    .action(async () => {
      try {
        await services.wallet.ensureActorRole(actorId, 'owner');
        const accounts = await services.wallet.listAccounts(actorId);
        if (accounts.length === 0) {
          console.log('暂无钱包账户');
          return;
        }
        for (const account of accounts) {
          const marker = account.isDefault ? '⭐' : ' ';
          console.log(`${marker} ${account.id} | ${account.name} | ${account.address}`);
        }
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  wallet
    .command('import')
    .description('导入钱包私钥')
    .requiredOption('--name <name>', '账户名称')
    .requiredOption('--private-key <key>', '钱包私钥')
    .action(async (options) => {
      try {
        await services.wallet.ensureActorRole(actorId, 'owner');
        const account = await services.wallet.importAccount({
          actorId,
          name: String(options.name),
          privateKey: String(options.privateKey)
        });
        logger.info(`✅ 已导入钱包: ${account.id} ${account.address}`);
      } catch (error) {
        logger.error(`❌ 导入失败: ${error}`);
        process.exit(1);
      }
    });

  wallet
    .command('set-default <accountId>')
    .description('设置默认钱包')
    .action(async (accountId: string) => {
      try {
        await services.wallet.ensureActorRole(actorId, 'owner');
        await services.wallet.setDefaultAccount(actorId, accountId);
        logger.info('✅ 默认钱包已更新');
      } catch (error) {
        logger.error(`❌ 更新失败: ${error}`);
        process.exit(1);
      }
    });

  wallet
    .command('audit')
    .description('查看钱包审计日志')
    .option('--limit <n>', '显示最近N条记录', '20')
    .action(async (options) => {
      try {
        await services.wallet.ensureActorRole(actorId, 'owner');
        const limit = Number(options.limit) || 20;
        const logs = await services.wallet.listAuditLogs(actorId, limit);
        for (const log of logs) {
          console.log(`${log.createdAt} | ${log.actorId} | ${log.action} | ${log.result}`);
        }
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 区块链浏览器命令 ==========

  const explorer = blockchain
    .command('explorer')
    .description('区块链浏览器查询');

  explorer
    .command('block <number>')
    .description('查询区块信息')
    .action(async (number: string) => {
      try {
        const blockNumber = Number(number);
        const block = await services.explorer.getBlock(blockNumber);
        console.log(JSON.stringify(block, null, 2));
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  explorer
    .command('tx <hash>')
    .description('查询交易信息')
    .action(async (hash: string) => {
      try {
        const tx = await services.explorer.getTransaction(hash);
        const receipt = await services.explorer.getTransactionReceipt(hash);
        console.log(JSON.stringify({ tx, receipt }, null, 2));
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  explorer
    .command('address <address>')
    .description('查询地址信息')
    .action(async (address: string) => {
      try {
        const summary = await services.explorer.getAddressSummary(address);
        console.log(JSON.stringify(summary, null, 2));
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 对话接口命令 ==========

  blockchain
    .command('assistant <text>')
    .description('对话意图识别与执行')
    .action(async (text: string) => {
      try {
        await services.wallet.ensureActorRole(actorId, 'owner');
        const result = await services.intent.handle({ actorId, text });
        console.log(JSON.stringify(result, null, 2));
      } catch (error) {
        logger.error(`❌ 处理失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== POS网络命令 ==========

  const pos = blockchain
    .command('pos')
    .description('管理POS网络');

  pos
    .command('init')
    .description('初始化POS网络')
    .action(async () => {
      try {
        await services.pos.initNetwork();
        logger.info('✅ POS网络初始化完成');
      } catch (error) {
        logger.error(`❌ 初始化失败: ${error}`);
        process.exit(1);
      }
    });

  pos
    .command('start')
    .description('启动POS网络')
    .action(async () => {
      try {
        await services.pos.startNetwork();
        logger.info('✅ POS网络已启动');
      } catch (error) {
        logger.error(`❌ 启动失败: ${error}`);
        process.exit(1);
      }
    });

  pos
    .command('stop')
    .description('停止POS网络')
    .action(async () => {
      try {
        await services.pos.stopNetwork();
        logger.info('✅ POS网络已停止');
      } catch (error) {
        logger.error(`❌ 停止失败: ${error}`);
        process.exit(1);
      }
    });

  pos
    .command('status')
    .description('查看POS网络状态')
    .action(async () => {
      try {
        const status = await services.pos.getNetworkStatus();
        console.log(JSON.stringify(status, null, 2));
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  pos
    .command('validators')
    .description('列出验证者节点')
    .action(async () => {
      try {
        const status = await services.pos.getNetworkStatus();
        const validators = status.nodes.filter((node) => node.role === 'validator');
        console.log(JSON.stringify(validators, null, 2));
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });
}
