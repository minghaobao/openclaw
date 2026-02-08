#!/usr/bin/env node
/**
 * 通过 API 创建 DOU - 使用正确的 header 格式
 *
 * 从前端源码 CVerseCoreLib.js 中提取的认证方式:
 * - headers.chainId = chainId
 * - headers.token = JSON.stringify({type, token, chainId, address, expireTime, signature})
 *
 * 签名消息格式: `${chainId}-${address.toLowerCase()}-${expireTime}`
 */

import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';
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

  // 签名消息格式: chainId-address-expireTime
  const message = `${CONFIG.chainId}-${addressLower}-${CONFIG.expireTime}`;
  const signature = await wallet.signMessage(message);

  console.log('签名消息:', message);
  console.log('签名:', signature.substring(0, 40) + '...');

  // 构建 token header (JSON字符串)
  const tokenObj = {
    type: 'Wallet',
    token: '',
    chainId: CONFIG.chainId,
    address: addressLower,
    expireTime: CONFIG.expireTime,
    signature: signature,
  };

  const tokenStr = JSON.stringify(tokenObj);

  return {
    'Content-Type': 'application/json',
    chainId: String(CONFIG.chainId),
    token: tokenStr,
    admin: tokenStr, // OS环境下 admin = token
    locale: 'zh_CN',
  };
}

async function createDOU() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const walletWithProvider = wallet.connect(provider);

  console.log('═'.repeat(80));
  console.log('通过 API 创建 DOU (正确 header 格式)');
  console.log('═'.repeat(80));

  console.log('\n钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('余额:', formatEther(balance), 'ETH');

  // 构建认证 headers
  const headers = await buildAuthHeaders(wallet);

  console.log('\nHeaders:');
  console.log('  chainId:', headers.chainId);
  console.log('  token:', headers.token.substring(0, 80) + '...');

  // Token 信息
  const tokenName = 'KFC' + Date.now().toString().slice(-4);
  const tokenSymbol = tokenName;

  console.log('\nToken:', tokenName, '/', tokenSymbol);

  // 步骤 1: 调用 pre API
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 1: 调用 launch/pre 获取 receiveAddress');
  console.log('═'.repeat(80));

  const preResponse = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      tokenName,
      tokenSymbol,
      chainId: CONFIG.chainId,
    }),
  });

  const preData = await preResponse.json();

  console.log('\n状态码:', preResponse.status);
  console.log('响应:', JSON.stringify(preData, null, 2));

  if (!preData.status || !preData.data?.receiveAddress) {
    console.log('\n❌ 未获取到 receiveAddress:', preData.msg);
    return;
  }

  const receiveAddress = preData.data.receiveAddress;
  console.log('\n✅ receiveAddress:', receiveAddress);

  // 步骤 2: 转账
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 2: 转账到 receiveAddress');
  console.log('═'.repeat(80));

  // fee 从 pre 接口返回,单位 wei
  const fee = preData.data.fee;
  console.log('费用:', fee, 'wei =', formatEther(fee), 'ETH');

  const tx = await walletWithProvider.sendTransaction({
    to: receiveAddress,
    value: BigInt(fee),
  });

  console.log('\n✅ 转账交易:', tx.hash);

  console.log('等待确认...');
  const receipt = await tx.wait();

  console.log('✅ 已确认, 区块号:', receipt?.blockNumber);

  // 步骤 3: 调用 launch API
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 3: 调用 launch API');
  console.log('═'.repeat(80));

  console.log('等待 5 秒...');
  await new Promise((resolve) => setTimeout(resolve, 5000));

  const launchResponse = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      tokenName,
      tokenSymbol,
      chainId: CONFIG.chainId,
      hash: tx.hash,
    }),
  });

  const launchData = await launchResponse.json();

  console.log('\n状态码:', launchResponse.status);
  console.log('响应:', JSON.stringify(launchData, null, 2));

  if (launchData.status) {
    console.log('\n' + '═'.repeat(80));
    console.log('🎉 DOU 创建成功!');
    console.log('═'.repeat(80));
    console.log('\n访问 https://dou-testnet.ruleos.com 查看');
  }
}

createDOU().catch(console.error);
