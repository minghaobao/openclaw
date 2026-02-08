#!/usr/bin/env node
/**
 * 测试 DOU API 查询
 */

import { createDouApiClient } from './src/client/api-client.js';
import { getDefaultConfig } from './src/config.js';

async function main() {
  const config = getDefaultConfig();
  const client = createDouApiClient(config);

  console.log('查询 Token 详情...\n');

  // 从 Token 列表获取第一个 Token
  const tokensResponse = await client.listTokens({ page: 1, limit: 5 });

  if (tokensResponse.items && tokensResponse.items.length > 0) {
    const firstToken = tokensResponse.items[0];
    console.log('第一个 Token:');
    console.log(`  名称: ${firstToken.name}`);
    console.log(`  地址: ${firstToken.tokenAddress}`);
    console.log(`  Platform 地址: ${(firstToken as any).platAddress || 'N/A'}`);
    console.log(`  Exchange 地址: ${(firstToken as any).exchangeAddress || 'N/A'}`);

    console.log('\n完整 Token 数据:');
    console.log(JSON.stringify(firstToken, null, 2));

    // 检查是否有 DOU 相关字段
    const tokenData = firstToken as any;
    console.log('\n检查 DOU 相关字段:');
    console.log(`  douId: ${tokenData.douId || 'N/A'}`);
    console.log(`  douCode: ${tokenData.douCode || 'N/A'}`);
    console.log(`  organizationId: ${tokenData.organizationId || 'N/A'}`);
    console.log(`  governanceAddress: ${tokenData.governanceAddress || 'N/A'}`);
    console.log(`  questAddress: ${tokenData.questAddress || 'N/A'}`);
  }
}

main().catch(console.error);
