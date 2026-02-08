#!/usr/bin/env node
/**
 * 端到端 DOU 创建流程:
 * 1. 构建认证 headers (token = JSON string)
 * 2. 调用 launch/pre 获取 receiveAddress + fee
 * 3. 转账 fee 到 receiveAddress
 * 4. 调用 launch API (传入 tx hash)
 * 5. 等待后台处理,验证 DOU 是否创建成功
 */

import { Wallet, JsonRpcProvider, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
  expireTime: 1999999999,
  rpcUrl: 'https://rpc-testnet.ruleos.com',
};

async function buildAuthHeaders(wallet: Wallet) {
  const addressLower = wallet.address.toLowerCase();
  const message = `${CONFIG.chainId}-${addressLower}-${CONFIG.expireTime}`;
  const signature = await wallet.signMessage(message);

  const tokenObj = {
    type: 'Wallet',
    token: '',
    chainId: CONFIG.chainId,
    address: addressLower,
    expireTime: CONFIG.expireTime,
    signature,
  };

  const tokenStr = JSON.stringify(tokenObj);

  return {
    'Content-Type': 'application/json',
    chainId: String(CONFIG.chainId),
    token: tokenStr,
    admin: tokenStr,
    locale: 'zh_CN',
  };
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const walletWithProvider = wallet.connect(provider);

  const ticker = 'E2E' + Date.now().toString().slice(-4);

  console.log('=== DOU E2E 创建流程 ===');
  console.log('钱包:', wallet.address);
  console.log('Ticker:', ticker);

  const balance = await provider.getBalance(wallet.address);
  console.log('余额:', formatEther(balance), 'ETH\n');

  // Step 1: 构建认证 headers
  const headers = await buildAuthHeaders(wallet);
  console.log('[1/4] 认证 headers 已构建');

  // Step 2: 调用 launch/pre
  console.log('[2/4] 调用 launch/pre ...');
  const preRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      tokenName: ticker,
      tokenSymbol: ticker,
      chainId: CONFIG.chainId,
    }),
  });

  const preData = await preRes.json();
  console.log('  状态:', preRes.status);
  console.log('  响应:', JSON.stringify(preData, null, 2));

  if (!preData.status || !preData.data?.receiveAddress) {
    console.log('  FAIL: 未获取到 receiveAddress');
    return;
  }

  const { receiveAddress, fee, douNetEnabled, douNetId, swapInTokenType, competitionId, postId } = preData.data;
  console.log('  receiveAddress:', receiveAddress);
  console.log('  fee:', fee, 'wei =', formatEther(fee), 'ETH');

  // Step 3: 转账
  console.log('\n[3/4] 转账到 receiveAddress ...');
  const tx = await walletWithProvider.sendTransaction({
    to: receiveAddress,
    value: BigInt(fee),
  });
  console.log('  tx hash:', tx.hash);

  console.log('  等待确认...');
  const receipt = await tx.wait();
  console.log('  已确认, 区块:', receipt?.blockNumber);

  // Step 4: 调用 launch API (使用前端源码中的确切参数格式)
  console.log('\n[4/4] 调用 launch API ...');
  await sleep(3000);

  const launchBody = {
    receiveAddress,
    payHash: receipt?.hash ?? tx.hash,
    chainId: CONFIG.chainId,
    ticker,
    douNetEnabled: douNetEnabled ?? false,
    douNetId: douNetId ?? 0,
    swapInTokenType: swapInTokenType ?? 'NATIVE',
    competitionId: competitionId ?? 0,
    postId: postId ?? 0,
  };
  console.log('  launch body:', JSON.stringify(launchBody, null, 2));

  const launchRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch`, {
    method: 'POST',
    headers,
    body: JSON.stringify(launchBody),
  });

  const launchData = await launchRes.json();
  console.log('  状态:', launchRes.status);
  console.log('  响应:', JSON.stringify(launchData, null, 2));

  if (launchData.status) {
    console.log('\n=== DOU 创建成功! ===');
  } else {
    console.log('\n  launch API 返回失败:', launchData.msg);
    console.log('  (后台可能仍在处理,稍后检查网站)');
  }

  // 验证: 查询组织列表看是否出现
  console.log('\n[验证] 等待 10 秒后查询 DOU 列表 ...');
  await sleep(10000);

  const listRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/list?chainId=${CONFIG.chainId}&page=1&pageSize=5`, {
    method: 'GET',
    headers,
  });

  const listData = await listRes.json();
  console.log('  DOU 列表响应:', JSON.stringify(listData, null, 2).substring(0, 500));

  if (listData.status && listData.data?.list) {
    const found = listData.data.list.find((item: any) =>
      item.tokenName === ticker || item.tokenSymbol === ticker || item.name === ticker
    );
    if (found) {
      console.log('\n  在列表中找到我们的 DOU:', found.tokenName || found.name);
    } else {
      console.log('\n  列表中未找到我们的 DOU (可能需要更多时间)');
      console.log('  列表中的名称:', listData.data.list.map((item: any) => item.tokenName || item.name).join(', '));
    }
  }

  console.log('\n完成! 请访问 https://dou-testnet.ruleos.com 查看');
}

main().catch(console.error);
