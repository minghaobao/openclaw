#!/usr/bin/env node
/**
 * 测试水龙头 API 调用
 */

import { readFileSync } from 'fs';

const walletFile = '.test-wallet.json';
const wallet = JSON.parse(readFileSync(walletFile, 'utf-8'));
const address = wallet.address;

console.log('测试钱包地址:', address);
console.log('\n' + '='.repeat(80));

const faucetEndpoints = [
  {
    name: '主水龙头 API',
    url: 'https://dou-testnet.ruleos.com/api/faucet',
    body: { address },
  },
  {
    name: '备用水龙头 API v1',
    url: 'https://dou-testnet.ruleos.com/api/v1/faucet',
    body: { address, chainId: 801 },
  },
  {
    name: '备用水龙头 API v2',
    url: 'https://dou-testnet.ruleos.com/faucet/claim',
    body: { walletAddress: address },
  },
];

for (const endpoint of faucetEndpoints) {
  console.log(`\n🔍 测试: ${endpoint.name}`);
  console.log(`URL: ${endpoint.url}`);
  console.log(`请求体:`, JSON.stringify(endpoint.body, null, 2));

  try {
    const response = await fetch(endpoint.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'RuleOS-DOU-Test/1.0',
      },
      body: JSON.stringify(endpoint.body),
    });

    console.log(`状态码: ${response.status} ${response.statusText}`);
    console.log(`Headers:`, Object.fromEntries(response.headers.entries()));

    const text = await response.text();
    console.log(`响应文本:`, text);

    try {
      const json = JSON.parse(text);
      console.log(`响应 JSON:`, JSON.stringify(json, null, 2));
    } catch {
      console.log('(响应不是 JSON 格式)');
    }
  } catch (error) {
    console.error(`❌ 请求失败:`, error);
  }

  console.log('='.repeat(80));
}
