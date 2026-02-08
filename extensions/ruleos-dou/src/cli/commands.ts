import type { Command } from 'commander';
import { formatEther, parseEther } from 'ethers';
import type { DouConfig } from '../types.js';
import type { DouApiClient } from '../client/api-client.js';
import { createWalletProvider } from '../wallet/provider.js';
import {
  TokenInteractions,
  TokenTrading,
  QuestManagement,
  Governance,
} from '../contracts/interactions.js';
import { resolveDOUContracts, requireDOUParam } from './dou-helper.js';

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

        // 计算年龄
        const ageSeconds = Math.floor(Date.now() / 1000) - detail.deployTime;
        const ageDays = Math.floor(ageSeconds / 86400);
        const ageDisplay = ageDays > 0 ? `${ageDays}天前` : `${Math.floor(ageSeconds / 3600)}小时前`;

        console.log(`\n🪙 Token 详情`);
        console.log('━'.repeat(80));
        console.log(`名称: ${detail.name} (${detail.symbol})`);
        console.log(`地址: ${detail.tokenAddress}`);
        console.log(`Chain ID: ${detail.chainID}`);
        console.log(`总供应量: ${detail.totalSupply.toLocaleString()}`);
        console.log(`描述: ${detail.description || 'N/A'}`);
        console.log(`创建时间: ${ageDisplay}`);

        console.log(`\n📈 市场数据`);
        console.log(`价格: ${formatNumber(Number.parseFloat(detail.price))}`);
        console.log(`市值: ${formatNumber(Number.parseFloat(detail.marketCap))}`);
        console.log(`流动性: ${formatNumber(Number.parseFloat(detail.liquidity))}`);
        console.log(`进度: ${(detail.progress * 100).toFixed(2)}%`);
        console.log(`24h 交易量: ${formatNumber(detail.volumeByOneDay)}`);
        console.log(`24h 变化: ${formatPercent(Number.parseFloat(detail.oneDayChange))}`);

        console.log(`\n👥 持有者信息`);
        console.log(`总成员数: ${detail.members}`);
        console.log(`有效持有者: ${(detail as any).effectiveHolder ?? 'N/A'}`);
        console.log(`金库占比: ${detail.treasuryPersent ? (detail.treasuryPersent * 100).toFixed(2) + '%' : 'N/A'}`);

        console.log(`\n🏷️ 其他信息`);
        console.log(`发行类型: ${detail.launchType}`);
        console.log(`是否热门: ${detail.isHot ? '是 🔥' : '否'}`);
        console.log(`任务完成度: ${detail.taskPersent}/${detail.taskCount}`);
        console.log(`交易所地址: ${detail.exchangeAddress}`);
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

  // ========== 钱包命令 ==========

  const wallet = dou.command('wallet').description('钱包管理');

  wallet
    .command('info')
    .description('查看钱包信息')
    .action(async () => {
      try {
        const walletProvider = createWalletProvider(config);
        const address = walletProvider.getAddress();
        const balance = await walletProvider.getBalance();
        const blockNumber = await walletProvider.getBlockNumber();

        console.log('\n💼 钱包信息');
        console.log('━'.repeat(80));
        console.log(`地址: ${address}`);
        console.log(`余额: ${formatEther(balance)} ETH`);
        console.log(`Chain ID: ${config.chainId}`);
        console.log(`当前区块: ${blockNumber}`);
        console.log('━'.repeat(80));
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  wallet
    .command('balance [address]')
    .description('查询地址余额')
    .action(async (address?: string) => {
      try {
        const walletProvider = createWalletProvider(config);
        const addr = address || walletProvider.getAddress();
        const balance = await walletProvider.getBalance(addr);

        console.log(`\n💰 ${addr}`);
        console.log(`   余额: ${formatEther(balance)} ETH`);
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  wallet
    .command('send <to> <amount>')
    .description('发送 ETH')
    .action(async (to: string, amount: string) => {
      try {
        logger.info(`💸 准备发送 ${amount} ETH 到 ${to}...`);

        const walletProvider = createWalletProvider(config);

        // 检查余额
        const balance = await walletProvider.getBalance();
        const sendAmount = parseEther(amount);

        if (balance < sendAmount) {
          throw new Error(`余额不足! 当前: ${formatEther(balance)} ETH`);
        }

        // 发送交易
        const tx = await walletProvider.sendEth(to, amount);
        logger.info(`📝 交易已提交: ${tx.hash}`);

        // 等待确认
        const receipt = await walletProvider.waitForTransaction(tx.hash);

        if (receipt?.status === 1) {
          console.log('\n✅ 转账成功!');
          console.log(`   交易哈希: ${tx.hash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 转账失败!');
        }
      } catch (error) {
        logger.error(`❌ 转账失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== Token 交易命令 ==========

  token
    .command('balance <address>')
    .description('查询 Token 余额')
    .option('--account <address>', '指定账户地址')
    .action(async (tokenAddress: string, options) => {
      try {
        const walletProvider = createWalletProvider(config);
        const tokenInteractions = new TokenInteractions(walletProvider);

        const balance = await tokenInteractions.getTokenBalance(
          tokenAddress,
          options.account,
        );

        const info = await tokenInteractions.getTokenInfo(tokenAddress);

        console.log(`\n💰 Token 余额`);
        console.log(`   Token: ${info.name} (${info.symbol})`);
        console.log(`   地址: ${options.account || walletProvider.getAddress()}`);
        console.log(`   余额: ${formatEther(balance)} ${info.symbol}`);
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  token
    .command('approve <address> <spender> <amount>')
    .description('授权 Token')
    .action(async (tokenAddress: string, spender: string, amount: string) => {
      try {
        logger.info(`💰 授权 ${amount} Token 给 ${spender}...`);

        const walletProvider = createWalletProvider(config);
        const tokenInteractions = new TokenInteractions(walletProvider);

        const receipt = await tokenInteractions.approveToken(
          tokenAddress,
          spender,
          amount,
        );

        if (receipt?.status === 1) {
          console.log('\n✅ 授权成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 授权失败!');
        }
      } catch (error) {
        logger.error(`❌ 授权失败: ${error}`);
        process.exit(1);
      }
    });

  token
    .command('transfer <address> <to> <amount>')
    .description('转账 Token')
    .action(async (tokenAddress: string, to: string, amount: string) => {
      try {
        logger.info(`💸 转账 ${amount} Token 到 ${to}...`);

        const walletProvider = createWalletProvider(config);
        const tokenInteractions = new TokenInteractions(walletProvider);

        const receipt = await tokenInteractions.transferToken(tokenAddress, to, amount);

        if (receipt?.status === 1) {
          console.log('\n✅ 转账成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 转账失败!');
        }
      } catch (error) {
        logger.error(`❌ 转账失败: ${error}`);
        process.exit(1);
      }
    });

  token
    .command('buy <address> <amount>')
    .description('买入 Token')
    .option('--max-eth <amount>', '最大支付 ETH 数量', '1.0')
    .action(async (tokenAddress: string, amount: string, options) => {
      try {
        logger.info(`🛒 买入 ${amount} Token...`);

        const walletProvider = createWalletProvider(config);
        const tokenTrading = new TokenTrading(walletProvider);

        // 检查余额
        const balance = await walletProvider.getBalance();
        const maxAmountIn = parseEther(options.maxEth);

        if (balance < maxAmountIn) {
          throw new Error(
            `余额不足! 当前: ${formatEther(balance)} ETH, 需要: ${options.maxEth} ETH`,
          );
        }

        const receipt = await tokenTrading.buyToken(
          tokenAddress,
          amount,
          options.maxEth,
        );

        if (receipt?.status === 1) {
          console.log('\n✅ 买入成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 买入失败!');
        }
      } catch (error) {
        logger.error(`❌ 买入失败: ${error}`);
        process.exit(1);
      }
    });

  token
    .command('sell <address> <amount>')
    .description('卖出 Token')
    .option('--min-eth <amount>', '最小获得 ETH 数量', '0.001')
    .action(async (tokenAddress: string, amount: string, options) => {
      try {
        logger.info(`💰 卖出 ${amount} Token...`);

        const walletProvider = createWalletProvider(config);
        const tokenTrading = new TokenTrading(walletProvider);

        const receipt = await tokenTrading.sellToken(
          tokenAddress,
          amount,
          options.minEth,
        );

        if (receipt?.status === 1) {
          console.log('\n✅ 卖出成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 卖出失败!');
        }
      } catch (error) {
        logger.error(`❌ 卖出失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== DOU 发射命令 (deploy 页面流程) ==========
  // 调用 launch/pre 获取 receiveAddress，转 10 ETH 后后台发射 DOU，需几分钟
  dou
    .command('deploy')
    .description(
      '发射 DOU：调用 launch/pre 获取接收地址，向该地址转 10 ETH 后后台发射（约需几分钟）',
    )
    .requiredOption('--name <name>', 'Token/DOU 名称')
    .requiredOption('--symbol <symbol>', 'Token 符号 (如 MYDOU)')
    .option('--amount <eth>', '向接收地址转账的 ETH 数量', '10')
    .option('--no-wait', '不轮询等待创建完成，仅完成转账即退出')
    .action(async (options) => {
      try {
        const walletProvider = createWalletProvider(config);
        const walletAddress = walletProvider.getAddress();
        const balance = await walletProvider.getBalance();
        const amountEth = options.amount;
        const amountWei = parseEther(amountEth);

        if (balance < amountWei) {
          throw new Error(
            `余额不足: 需要 ${amountEth} ETH，当前 ${formatEther(balance)} ETH`,
          );
        }

        logger.info('📡 调用 launch/pre 获取接收地址...');
        const message = `Create DOU: ${options.name}\nTimestamp: ${Date.now()}`;
        const signature = await walletProvider.getWallet().signMessage(message);

        const pre = await client.launchPre({
          tokenName: options.name,
          tokenSymbol: options.symbol,
          chainId: config.chainId,
          walletAddress,
          message,
          signature,
        });

        console.log(`\n✅ 接收地址: ${pre.receiveAddress}`);
        console.log(`   请向该地址转账 ${amountEth} ETH，后台将自动发射 DOU。`);
        logger.info(`💸 向 ${pre.receiveAddress} 转账 ${amountEth} ETH...`);

        const tx = await walletProvider.sendEth(pre.receiveAddress, amountEth);
        logger.info(`📝 交易已提交: ${tx.hash}`);
        const receipt = await walletProvider.waitForTransaction(tx.hash);

        if (receipt?.status !== 1) {
          logger.error('❌ 转账交易失败');
          process.exit(1);
        }
        console.log('\n✅ 转账已确认，后台正在发射 DOU（约需几分钟）...');

        if (options.noWait) {
          console.log('   使用 --no-wait 已跳过轮询，请稍后在平台查看组织列表。');
          return;
        }

        logger.info('⏳ 轮询创建状态（每 10 秒），最多等待约 10 分钟...');
        const maxAttempts = 60;
        for (let i = 0; i < maxAttempts; i++) {
          await new Promise((r) => setTimeout(r, 10000));
          const orgs = await client.listOrganizations({
            chainId: config.chainId,
            page: 1,
            size: 5,
          });
          const latest = orgs[0];
          if (latest?.tokenLaunchInfo?.status === 'Success') {
            console.log('\n🎉 DOU 创建成功!');
            console.log(`   ID: ${latest.id}`);
            console.log(`   名称: ${latest.name}`);
            console.log(`   代码: ${latest.code}`);
            if (latest.tokenLaunchInfo?.token) {
              console.log(`   Token: ${latest.tokenLaunchInfo.token}`);
            }
            return;
          }
          logger.info(`   第 ${i + 1}/${maxAttempts} 次检查...`);
        }
        console.log('\n⚠️ 超时：请稍后在平台查看组织列表确认是否创建成功。');
      } catch (error) {
        logger.error(`❌ 发射失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 话题/任务命令 ==========

  const quest = dou.command('quest').description('话题和任务管理');

  quest
    .command('create-prize')
    .description('创建悬赏主题 (所有参与者分奖)')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .requiredOption('--theme <theme>', '主题 ID/名称')
    .requiredOption('--token <address>', '奖励 Token 地址')
    .requiredOption('--amount <amount>', '奖励总额')
    .option('--duration <days>', '持续天数', '7')
    .option('--all-rewards', '所有参与者都获奖', true)
    .action(async (options) => {
      try {
        logger.info(`📝 创建悬赏主题: ${options.theme}...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const questManagement = new QuestManagement(walletProvider, contracts);

        const duration = Number.parseInt(options.duration, 10) * 86400;

        const receipt = await questManagement.createPrizeTheme({
          theme: options.theme,
          token: options.token,
          amount: options.amount,
          duration,
          allRewards: options.allRewards,
        });

        if (receipt?.status === 1) {
          console.log('\n✅ 悬赏主题创建成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 创建失败!');
        }
      } catch (error) {
        logger.error(`❌ 创建失败: ${error}`);
        process.exit(1);
      }
    });

  quest
    .command('create-topn')
    .description('创建排行榜主题 (Top N 获奖)')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .requiredOption('--theme <theme>', '主题 ID/名称')
    .requiredOption('--token <address>', '奖励 Token 地址')
    .requiredOption('--amount <amount>', '奖励总额')
    .requiredOption('--topk <number>', '前 K 名获奖')
    .option('--duration <days>', '持续天数', '7')
    .option('--reward-type <type>', '奖励类型 (0:平均 1:加权)', '0')
    .action(async (options) => {
      try {
        logger.info(`🏆 创建 Top${options.topk} 主题: ${options.theme}...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const questManagement = new QuestManagement(walletProvider, contracts);

        const duration = Number.parseInt(options.duration, 10) * 86400;
        const topK = Number.parseInt(options.topk, 10);
        const rewardType = Number.parseInt(options.rewardType, 10);

        const receipt = await questManagement.createTopNTheme({
          theme: options.theme,
          token: options.token,
          amount: options.amount,
          topK,
          duration,
          rewardType,
        });

        if (receipt?.status === 1) {
          console.log('\n✅ 排行榜主题创建成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 创建失败!');
        }
      } catch (error) {
        logger.error(`❌ 创建失败: ${error}`);
        process.exit(1);
      }
    });

  quest
    .command('submit <theme> <idea>')
    .description('提交想法/参与主题')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .action(async (theme: string, idea: string, options) => {
      try {
        logger.info(`💡 提交想法到主题: ${theme}...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const questManagement = new QuestManagement(walletProvider, contracts);

        const receipt = await questManagement.submitIdea(theme, idea);

        if (receipt?.status === 1) {
          console.log('\n✅ 提交成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
        } else {
          console.log('\n❌ 提交失败!');
        }
      } catch (error) {
        logger.error(`❌ 提交失败: ${error}`);
        process.exit(1);
      }
    });

  quest
    .command('claim <theme>')
    .description('领取主题奖励')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .action(async (theme: string, options) => {
      try {
        logger.info(`🎁 领取主题 ${theme} 的奖励...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const questManagement = new QuestManagement(walletProvider, contracts);

        const receipt = await questManagement.claimReward(theme);

        if (receipt?.status === 1) {
          console.log('\n✅ 领取成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
        } else {
          console.log('\n❌ 领取失败!');
        }
      } catch (error) {
        logger.error(`❌ 领取失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 治理命令 ==========

  const governance = dou.command('governance').description('治理投票管理');

  governance
    .command('create-proposal')
    .description('创建简单提案 (无需执行链上操作)')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .requiredOption('--description <description>', '提案描述')
    .action(async (options) => {
      try {
        logger.info(`📋 创建提案...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const gov = new Governance(walletProvider, contracts);

        const receipt = await gov.createSimpleProposal(options.description);

        if (receipt?.status === 1) {
          console.log('\n✅ 提案创建成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 创建失败!');
        }
      } catch (error) {
        logger.error(`❌ 创建失败: ${error}`);
        process.exit(1);
      }
    });

  governance
    .command('vote <proposal-id> <support>')
    .description('投票 (support: 0=反对, 1=赞成, 2=弃权)')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .option('--reason <reason>', '投票理由')
    .action(async (proposalId: string, support: string, options) => {
      try {
        const supportNum = Number.parseInt(support, 10);
        if (![0, 1, 2].includes(supportNum)) {
          throw new Error('support 必须是 0(反对), 1(赞成), 或 2(弃权)');
        }

        const supportText = ['反对', '赞成', '弃权'][supportNum];
        logger.info(`🗳️  对提案 #${proposalId} 投票: ${supportText}...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const gov = new Governance(walletProvider, contracts);

        const receipt = await gov.vote(
          Number.parseInt(proposalId, 10),
          supportNum as 0 | 1 | 2,
          options.reason,
        );

        if (receipt?.status === 1) {
          console.log('\n✅ 投票成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 投票失败!');
        }
      } catch (error) {
        logger.error(`❌ 投票失败: ${error}`);
        process.exit(1);
      }
    });

  governance
    .command('execute')
    .description('执行提案 (仅支持简单提案)')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .requiredOption('--description <description>', '提案描述 (必须与创建时完全一致)')
    .action(async (options) => {
      try {
        logger.info(`⚡ 执行提案...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const gov = new Governance(walletProvider, contracts);

        // 计算 description hash
        const { keccak256, toUtf8Bytes } = await import('ethers');
        const descriptionHash = keccak256(toUtf8Bytes(options.description));

        // 对于简单提案,targets/values/calldatas 都是空数组
        const receipt = await gov.executeProposal([], [], [], descriptionHash);

        if (receipt?.status === 1) {
          console.log('\n✅ 提案执行成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 执行失败!');
        }
      } catch (error) {
        logger.error(`❌ 执行失败: ${error}`);
        process.exit(1);
      }
    });

  governance
    .command('proposal <proposal-id>')
    .description('查询提案投票结果')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .action(async (proposalId: string, options) => {
      try {
        logger.info(`🔍 查询提案 #${proposalId} 投票结果...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const gov = new Governance(walletProvider, contracts);

        const votes = await gov.getProposalVotes(Number.parseInt(proposalId, 10));

        console.log(`\n📋 提案 #${proposalId} 投票结果`);
        console.log('━'.repeat(80));
        console.log(`赞成票: ${formatEther(votes.forVotes)}`);
        console.log(`反对票: ${formatEther(votes.againstVotes)}`);
        console.log(`弃权票: ${formatEther(votes.abstainVotes)}`);
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  governance
    .command('has-voted <proposal-id>')
    .description('检查地址是否已对提案投票')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .option('--address <address>', '要查询的地址 (默认为当前钱包)')
    .action(async (proposalId: string, options) => {
      try {
        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const gov = new Governance(walletProvider, contracts);

        const addr = options.address || walletProvider.getAddress();
        const hasVoted = await gov.hasVoted(Number.parseInt(proposalId, 10), addr);

        console.log(`\n🗳️  投票状态`);
        console.log(`   提案: #${proposalId}`);
        console.log(`   地址: ${addr}`);
        console.log(`   已投票: ${hasVoted ? '是' : '否'}`);
      } catch (error) {
        logger.error(`❌ 查询失败: ${error}`);
        process.exit(1);
      }
    });

  governance
    .command('claim <proposal-id>')
    .description('领取治理奖励')
    .requiredOption('--dou <code>', 'DOU code 或 Token 地址')
    .action(async (proposalId: string, options) => {
      try {
        logger.info(`🎁 领取提案 #${proposalId} 的治理奖励...`);

        const walletProvider = createWalletProvider(config);
        const contracts = await resolveDOUContracts(options.dou, config, client);
        const gov = new Governance(walletProvider, contracts);

        const receipt = await gov.claimGovernanceReward(Number.parseInt(proposalId, 10));

        if (receipt?.status === 1) {
          console.log('\n✅ 领取成功!');
          console.log(`   交易哈希: ${receipt.transactionHash}`);
          console.log(`   Gas 消耗: ${receipt.gasUsed.toString()}`);
        } else {
          console.log('\n❌ 领取失败!');
        }
      } catch (error) {
        logger.error(`❌ 领取失败: ${error}`);
        process.exit(1);
      }
    });

  // ========== 龙头命令 ==========

  dou
    .command('faucet')
    .description('从测试网龙头获取 ETH')
    .option('--address <address>', '目标地址（默认使用当前钱包）')
    .option('--wait', '等待交易确认', true)
    .option('--no-wait', '不等待交易确认')
    .option('--min-balance <eth>', '最小余额阈值（低于此值才请求）', '0.1')
    .action(async (options) => {
      try {
        const { createFaucetClient } = await import('../faucet/index.js');

        const walletProvider = createWalletProvider(config);
        const address = options.address || walletProvider.getAddress();

        logger.info(`🚰 检查 ${address} 的余额...`);

        // 创建龙头客户端
        const faucetClient = createFaucetClient({
          baseUrl: config.faucetUrl || config.apiBaseUrl,
          chainId: config.chainId,
        });

        // 检查是否需要充值
        const minBalance = parseEther(options.minBalance);
        const currentBalance = await walletProvider.getBalance(address);

        if (currentBalance >= minBalance) {
          console.log(
            `\n✅ 余额充足: ${formatEther(currentBalance)} ETH (阈值: ${options.minBalance} ETH)`,
          );
          return;
        }

        logger.info(`当前余额: ${formatEther(currentBalance)} ETH，正在请求测试币...`);

        if (options.wait) {
          const result = await faucetClient.requestAndConfirm(
            { address },
            walletProvider,
          );

          if (result.confirmed) {
            const newBalance = await walletProvider.getBalance(address);
            console.log('\n✅ 龙头请求成功!');
            if (result.txHash) {
              console.log(`   交易哈希: ${result.txHash}`);
            }
            console.log(`   新余额: ${formatEther(newBalance)} ETH`);
          } else {
            console.log('\n⏳ 龙头请求已提交但未确认');
            if (result.txHash) {
              console.log(`   交易哈希: ${result.txHash}`);
            }
          }
        } else {
          const result = await faucetClient.requestTokens({ address });
          console.log('\n📤 龙头请求已提交!');
          if (result.txHash) {
            console.log(`   交易哈希: ${result.txHash}`);
          }
          console.log(`   消息: ${result.message || '请等待交易确认'}`);
        }
      } catch (error) {
        logger.error(`❌ 龙头请求失败: ${error}`);
        process.exit(1);
      }
    });
}
