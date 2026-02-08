#!/usr/bin/env node
/**
 * RuleOS DOU API 快速测试
 *
 * 无需钱包私钥,仅测试 API 查询功能
 */

import { getDefaultConfig } from './src/config.js';
import { createDouApiClient } from './src/client/api-client.js';

console.log(`
╔════════════════════════════════════════════════════════════════════════╗
║                                                                        ║
║              RuleOS DOU API 快速测试                                     ║
║              仅查询功能,无需钱包配置                                      ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════╝
`);

async function main() {
  console.log('📋 测试配置:');
  console.log('   API: https://dou-testnet.ruleos.com/api/v1');
  console.log('   RPC: https://dou-testnet.ruleos.com/rpc');
  console.log('   Chain ID: 801\n');

  // 创建配置 (不需要私钥)
  const config = getDefaultConfig();

  const client = createDouApiClient(config);

  console.log('================================================================================');
  console.log('  📡 测试 1: 查询 Token 列表');
  console.log('================================================================================\n');

  try {
    const tokensResponse = await client.listTokens({
      page: 1,
      limit: 10,
    });

    if (tokensResponse.items && tokensResponse.items.length > 0) {
      console.log(`✅ 成功获取 ${tokensResponse.items.length} 个 Token\n`);

      // 打印第一个 Token 的原始数据
      console.log('🔍 第一个 Token 的原始数据:');
      console.log(JSON.stringify(tokensResponse.items[0], null, 2));
      console.log('\n');

      console.log('📊 Token 列表:');
      console.log('━'.repeat(100));
      console.log(
        '序号'.padEnd(6) +
        '名称'.padEnd(25) +
        '符号'.padEnd(12) +
        '地址'.padEnd(45) +
        '持有者'
      );
      console.log('━'.repeat(100));

      tokensResponse.items.forEach((token: any, index: number) => {
        const name = (token.name || 'N/A').substring(0, 23);
        const symbol = (token.symbol || 'N/A').substring(0, 10);
        const address = token.tokenAddress || 'N/A';
        const holders = token.holderCount || 0;

        console.log(
          `${(index + 1).toString().padEnd(6)}` +
          `${name.padEnd(25)}` +
          `${symbol.padEnd(12)}` +
          `${address.padEnd(45)}` +
          `${holders}`
        );
      });

      console.log('━'.repeat(100));
      console.log(`\n总计: ${tokensResponse.total || tokensResponse.items.length} 个 Token\n`);

      // 测试第一个 Token 的详情
      if (tokensResponse.items[0]?.tokenAddr) {
        const testTokenAddress = tokensResponse.items[0].tokenAddr;

        console.log('================================================================================');
        console.log('  📈 测试 2: 查询 Token 详情');
        console.log('================================================================================\n');

        console.log(`Token 地址: ${testTokenAddress}\n`);

        try {
          const tokenDetail = await client.getTokenDetail({
            chainId: 801,
            tokenAddr: testTokenAddress,
          });

          if (tokenDetail) {
            console.log('✅ Token 详情获取成功\n');

            console.log('📋 基本信息:');
            console.log('━'.repeat(80));
            console.log(`   名称: ${tokenDetail.name || 'N/A'}`);
            console.log(`   符号: ${tokenDetail.symbol || 'N/A'}`);
            console.log(`   地址: ${tokenDetail.tokenAddr || 'N/A'}`);
            console.log(`   创建者: ${tokenDetail.creator || 'N/A'}`);
            console.log('━'.repeat(80));

            console.log('\n📊 市场数据:');
            console.log('━'.repeat(80));
            console.log(`   当前价格: ${tokenDetail.price || 'N/A'}`);
            console.log(`   市值: ${tokenDetail.marketCap || 'N/A'}`);
            console.log('━'.repeat(80));

            console.log('\n👥 持有数据:');
            console.log('━'.repeat(80));
            console.log(`   持有者数量: ${tokenDetail.holderCount || 0}`);
            console.log(`   总供应量: ${tokenDetail.totalSupply || 'N/A'}`);
            console.log('━'.repeat(80));

            console.log('\n📜 其他信息:');
            console.log('━'.repeat(80));
            console.log(`   描述: ${tokenDetail.description || 'N/A'}`);
            console.log('━'.repeat(80));
          } else {
            console.log('⚠️  Token 详情数据为空');
          }
        } catch (error) {
          console.log(`❌ Token 详情查询失败: ${error}`);
        }
      }

    } else {
      console.log('⚠️  Token 列表为空');
    }
  } catch (error) {
    console.log(`❌ Token 列表查询失败: ${error}`);
  }

  // 测试 DOU 详情查询 (如果有 DOU Code)
  const testDouCode = process.env.TEST_DOU_CODE;

  if (testDouCode) {
    console.log('\n================================================================================');
    console.log('  🏛️  测试 3: 查询 DOU 详情');
    console.log('================================================================================\n');

    console.log(`DOU Code: ${testDouCode}\n`);

    try {
      const douDetail = await client.getDOUDetail(testDouCode);

      if (douDetail) {
        console.log('✅ DOU 详情获取成功\n');
        console.log('📋 DOU 信息:');
        console.log('━'.repeat(80));
        console.log(JSON.stringify(douDetail, null, 2));
        console.log('━'.repeat(80));
      } else {
        console.log('⚠️  DOU 详情数据为空');
      }
    } catch (error) {
      console.log(`❌ DOU 详情查询失败: ${error}`);
      console.log('提示: 确认 DOU Code 是否正确,或者 API 可能需要其他参数');
    }
  } else {
    console.log('\n================================================================================');
    console.log('  ℹ️  跳过 DOU 详情测试');
    console.log('================================================================================');
    console.log('\n提示: 设置环境变量 TEST_DOU_CODE 以测试 DOU 详情查询');
    console.log('例如: export TEST_DOU_CODE=BTL73HF\n');
  }

  // 测试总结
  console.log('\n================================================================================');
  console.log('  ✨ 测试完成');
  console.log('================================================================================\n');

  console.log('✅ API 快速测试执行完毕!');
  console.log('\n📚 下一步:');
  console.log('   1. 配置钱包私钥: 编辑 .env.test 文件');
  console.log('   2. 运行完整测试: ./run-test.sh');
  console.log('   3. 使用 CLI 命令: openclaw dou ...\n');
}

main().catch((error) => {
  console.error('\n❌ 测试失败:', error);
  if (error instanceof Error && error.stack) {
    console.error('\n错误堆栈:');
    console.error(error.stack);
  }
  process.exit(1);
});
