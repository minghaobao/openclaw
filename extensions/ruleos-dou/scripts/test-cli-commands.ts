#!/usr/bin/env tsx
/**
 * 测试 CLI 命令是否正确注册
 */

import { Command } from 'commander';
import { registerDouCommands } from '../src/cli/commands.js';

// 创建测试配置
const testConfig = {
  enabled: true,
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801,
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletPrivateKey: '0x0000000000000000000000000000000000000000000000000000000000000001',
  monitorIntervalMs: 60000,
};

// 创建测试 API 客户端
const testClient = {
  listTokens: async () => ({ items: [], total: 0, page: 1, limit: 10 }),
  getTokenDetail: async () => ({} as any),
  getDOUDetail: async () => ({} as any),
};

// 创建测试 logger
const testLogger = {
  debug: (msg: string) => {},
  info: (msg: string) => console.log(`  ${msg}`),
  warn: (msg: string) => console.log(`  ⚠️  ${msg}`),
  error: (msg: string) => console.log(`  ❌ ${msg}`),
};

// 创建 commander 程序
const program = new Command();

// 注册命令
registerDouCommands(program, testConfig, testClient as any, testLogger);

// 提取所有命令
function extractCommands(cmd: Command, prefix = ''): string[] {
  const commands: string[] = [];
  const currentPath = prefix ? `${prefix} ${cmd.name()}` : cmd.name();

  if (prefix) {
    commands.push(currentPath);
  }

  for (const subCmd of cmd.commands) {
    commands.push(...extractCommands(subCmd, currentPath || cmd.name()));
  }

  return commands;
}

// 测试命令注册
console.log('🧪 测试 RuleOS DOU CLI 命令注册\n');

const allCommands = extractCommands(program);

console.log('✅ 已注册的命令:\n');

// 按类别分组显示
const categories = {
  '配置管理': allCommands.filter((c) => c.includes('config')),
  'Token 查询': allCommands.filter(
    (c) => c.includes('token') && (c.includes('list') || c.includes('info')),
  ),
  'Token 交易': allCommands.filter(
    (c) =>
      c.includes('token') &&
      (c.includes('buy') ||
        c.includes('sell') ||
        c.includes('approve') ||
        c.includes('transfer') ||
        c.includes('balance')),
  ),
  '钱包管理': allCommands.filter((c) => c.includes('wallet')),
  'DOU 管理': allCommands.filter(
    (c) => c.includes('dou') && !c.includes('quest') && !c.includes('governance'),
  ),
  '话题任务': allCommands.filter((c) => c.includes('quest')),
  '治理投票': allCommands.filter((c) => c.includes('governance')),
};

for (const [category, commands] of Object.entries(categories)) {
  if (commands.length > 0) {
    console.log(`📌 ${category}:`);
    for (const cmd of commands) {
      console.log(`   - ${cmd}`);
    }
    console.log();
  }
}

console.log(`📊 统计:`);
console.log(`   总命令数: ${allCommands.length}`);
console.log(`   类别数: ${Object.keys(categories).length}`);

// 验证关键命令
const requiredCommands = [
  'dou config',
  'dou token list',
  'dou token info',
  'dou token buy',
  'dou token sell',
  'dou wallet info',
  'dou create',
  'dou quest create-topic',
  'dou quest create-quest',
  'dou governance create-proposal',
  'dou governance vote',
];

console.log(`\n✅ 验证关键命令:`);
const missing = requiredCommands.filter((cmd) => !allCommands.includes(cmd));

if (missing.length === 0) {
  console.log('   ✅ 所有关键命令都已正确注册!');
} else {
  console.log('   ❌ 以下命令缺失:');
  for (const cmd of missing) {
    console.log(`      - ${cmd}`);
  }
  process.exit(1);
}

console.log('\n🎉 测试通过!');
