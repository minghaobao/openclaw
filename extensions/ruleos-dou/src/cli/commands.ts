import type { Command } from 'commander';
import type { DouConfig } from '../types.js';
import type { DouApiClient } from '../client/api-client.js';

/**
 * 插件日志接口
 */
type PluginLogger = {
  debug?: (message: string) => void;
  info: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
};

/**
 * 格式化数字为易读格式
 */
const formatNumber = (num: number): string => {
  if (num >= 1_000_000) {
    return `$${(num / 1_000_000).toFixed(2)}M`;
  }
  if (num >= 1_000) {
    return `$${(num / 1_000).toFixed(2)}K`;
  }
  return `$${num.toFixed(2)}`;
};

/**
 * 格式化百分比
 */
const formatPercent = (num: number): string => {
  const sign = num >= 0 ? '+' : '';
  return `${sign}${num.toFixed(2)}%`;
};

/**
 * 注册 DOU CLI 命令
 */
export function registerDouCommands(
  program: Command,
  config: DouConfig,
  client: DouApiClient,
  logger: PluginLogger,
): void {
  const dou = program.command('dou').description('RuleOS DOU 平台管理');

  // ========== Token 命令 ==========

  const token = dou.command('token').description('Token 查询和管理');

  token
    .command('list')
    .description('查询 Token 列表')
    .option('--page <number>', '页码', '1')
    .option('--limit <number>', '每页数量', '10')
    .option('--search <keyword>', '搜索关键词')
    .option('--json', '以 JSON 格式输出')
    .action(async (options) => {
      try {
        logger.info('🔍 正在查询 Token 列表...');

        const result = await client.listTokens({
          page: Number.parseInt(options.page, 10),
          limit: Number.parseInt(options.limit, 10),
          search: options.search,
        });

        if (options.json) {
          console.log(JSON.stringify(result, null, 2));
          return;
        }

        console.log(`\n📊 Token 列表 (第 ${result.page} 页，共 ${result.total} 个)`);
        console.log('━'.repeat(100));

        if (result.items.length === 0) {
          console.log('暂无 Token');
          return;
        }

        for (const t of result.items) {
          // 计算年龄
          const ageSeconds = Math.floor(Date.now() / 1000) - t.deployTime;
          const ageDays = Math.floor(ageSeconds / 86400);
          const ageDisplay = ageDays > 0 ? `${ageDays}d` : `${Math.floor(ageSeconds / 3600)}h`;

          console.log(`\n🪙 ${t.name} (${t.symbol})`);
          console.log(`   地址: ${t.tokenAddress}`);
          console.log(`   年龄: ${ageDisplay}`);
          console.log(`   价格: ${formatNumber(Number.parseFloat(t.price))}`);
          console.log(`   市值: ${formatNumber(Number.parseFloat(t.marketCap))}`);
          console.log(`   流动性: ${formatNumber(Number.parseFloat(t.liquidity))}`);
          console.log(`   持有者: ${t.members}`);
          console.log(`   24h 变化: ${formatPercent(Number.parseFloat(t.oneDayChange))}`);
          console.log(`   24h 交易量: ${formatNumber(t.volumeByOneDay)}`);
        }

        console.log(`\n━`.repeat(100));
        console.log(`提示: 使用 --page <n> 查看其他页`);
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  token
    .command('info <address>')
    .description('查询 Token 详情')
    .option('--json', '以 JSON 格式输出')
    .action(async (address: string, options) => {
      try {
        logger.info(`🔍 正在查询 Token ${address}...`);

        const detail = await client.getTokenDetail({
          chainId: config.chainId,
          tokenAddr: address,
        });

        if (options.json) {
          console.log(JSON.stringify(detail, null, 2));
          return;
        }

        console.log(`\n🪙 Token 详情`);
        console.log('━'.repeat(80));
        console.log(`名称: ${detail.name}`);
        console.log(`符号: ${detail.symbol}`);
        console.log(`地址: ${detail.address}`);
        console.log(`DOU 代码: ${detail.douCode}`);
        console.log(`\n📈 市场数据`);
        console.log(`价格: ${formatNumber(detail.price)}`);
        console.log(`市值: ${formatNumber(detail.marketCap)}`);
        console.log(`流动性: ${formatNumber(detail.liquidity)}`);
        console.log(`24h 交易量: ${formatNumber(detail.volume24h)}`);
        console.log(`24h 变化: ${formatPercent(detail.change24h)}`);
        console.log(`24h 交易数: ${detail.txs24h}`);
        console.log(`持有者数量: ${detail.holders}`);

        if (detail.treasuryAddress) {
          console.log(`\n💰 金库信息`);
          console.log(`地址: ${detail.treasuryAddress}`);
          console.log(`余额: ${detail.treasuryBalance ?? 'N/A'} ${detail.symbol}`);
          console.log(`占比: ${detail.treasuryPercent ?? 'N/A'}%`);
        }

        console.log(`\n⏰ 创建时间: ${detail.age}`);
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== DOU 命令 ==========

  dou
    .command('info <code>')
    .description('查询 DOU 详情')
    .option('--json', '以 JSON 格式输出')
    .action(async (code: string, options) => {
      try {
        logger.info(`🔍 正在查询 DOU ${code}...`);

        const detail = await client.getDOUDetail(code);

        if (options.json) {
          console.log(JSON.stringify(detail, null, 2));
          return;
        }

        console.log(`\n🏛️ DOU 详情`);
        console.log('━'.repeat(80));
        console.log(`名称: ${detail.name}`);
        console.log(`代码: ${detail.code}`);
        console.log(`描述: ${detail.description}`);
        console.log(`\n🪙 Token 信息`);
        console.log(`地址: ${detail.tokenAddress}`);
        console.log(`名称: ${detail.tokenName}`);
        console.log(`符号: ${detail.tokenSymbol}`);
        console.log(`\n👥 成员信息`);
        console.log(`成员数量: ${detail.memberCount}`);

        if (detail.onchainLogs) {
          console.log(`链上日志: ${detail.onchainLogs}`);
        }

        if (detail.proposalCount !== undefined) {
          console.log(`\n📋 统计信息`);
          console.log(`提案数量: ${detail.proposalCount}`);
          console.log(`任务数量: ${detail.questCount ?? 0}`);
        }

        if (detail.treasuryAddress) {
          console.log(`\n💰 金库地址: ${detail.treasuryAddress}`);
        }

        if (detail.stakingAmount) {
          console.log(`\n🔒 治理质押`);
          console.log(`质押数量: ${detail.stakingAmount}`);
          console.log(`质押者数量: ${detail.stakerCount ?? 0}`);
        }
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 配置命令 ==========

  dou
    .command('config')
    .description('查看当前 DOU 配置')
    .option('--json', '以 JSON 格式输出')
    .action((options) => {
      if (options.json) {
        console.log(JSON.stringify(config, null, 2));
      } else {
        console.log('⚙️  RuleOS DOU 配置');
        console.log('━'.repeat(50));
        console.log(`启用状态: ${config.enabled ? '✅' : '❌'}`);
        console.log(`API URL: ${config.apiBaseUrl}`);
        console.log(`Chain ID: ${config.chainId}`);
        console.log(
          `钱包私钥: ${config.walletPrivateKey ? '已配置 ✅' : '未配置 ❌'}`,
        );
        console.log(`监控间隔: ${config.monitorIntervalMs}ms`);
      }
    });
}
