#!/usr/bin/env node
/**
 * 尝试直接支付方式
 * 也许系统有一个固定的接收地址,转账后会自动创建DOU
 */

import { Wallet, JsonRpcProvider, formatEther, parseEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
};

async function tryAllEndpoints() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));

  console.log('钱包:', walletData.address);

  // 尝试不同的端点
  const endpoints = [
    '/api/v1/organization/token/launch/address',
    '/api/v1/organization/token/launch/receive',
    '/api/v1/organization/token/receive',
    '/api/v1/organization/receive',
    '/api/v1/launch/address',
    '/api/v1/payment/address',
    '/api/v1/config',
    '/api/v1/organization/config',
  ];

  console.log('\n尝试获取接收地址...\n');

  for (const endpoint of endpoints) {
    try {
      // 尝试 GET
      let response = await fetch(CONFIG.apiBaseUrl + endpoint);
      let data = await response.json();

      if (response.status === 200 && data.status !== false) {
        console.log(`✓ GET ${endpoint}`);
        console.log('  响应:', JSON.stringify(data, null, 2).substring(0, 300));

        if (data.receiveAddress || data.data?.receiveAddress || data.address) {
          const addr = data.receiveAddress || data.data?.receiveAddress || data.address;
          console.log('\n✅ 找到接收地址:', addr);
          return addr;
        }
      }

      // 尝试 POST
      response = await fetch(CONFIG.apiBaseUrl + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenName: 'Test',
          tokenSymbol: 'TEST',
          chainId: 801,
        }),
      });

      data = await response.json();

      if (response.status === 200 && data.code !== 2001 && data.code !== 201) {
        console.log(`✓ POST ${endpoint}`);
        console.log('  响应:', JSON.stringify(data, null, 2).substring(0, 300));

        if (data.receiveAddress || data.data?.receiveAddress || data.address) {
          const addr = data.receiveAddress || data.data?.receiveAddress || data.address;
          console.log('\n✅ 找到接收地址:', addr);
          return addr;
        }
      }
    } catch (e) {
      // 忽略错误
    }
  }

  // 检查config端点可能返回的系统地址
  try {
    const response = await fetch(CONFIG.apiBaseUrl + '/api/v1/organization/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chainId: 801 }),
    });

    const data = await response.json();
    console.log('\nconfig 响应:', JSON.stringify(data, null, 2));

    // 从config中查找可能的接收地址
    const searchForAddress = (obj: any, path = ''): string | null => {
      if (typeof obj === 'string' && obj.match(/^0x[0-9a-fA-F]{40}$/)) {
        console.log(`  找到地址 ${path}:`, obj);
        return obj;
      }
      if (typeof obj === 'object' && obj !== null) {
        for (const key in obj) {
          const result = searchForAddress(obj[key], `${path}.${key}`);
          if (result) return result;
        }
      }
      return null;
    };

    const foundAddr = searchForAddress(data);
    if (foundAddr) {
      console.log('\n✅ 从config中找到地址:', foundAddr);
      return foundAddr;
    }
  } catch (e) {
    console.log('config查询失败');
  }

  console.log('\n未找到接收地址');
  return null;
}

async function testPayment(receiveAddress: string) {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const wallet = new Wallet(walletData.privateKey, provider);

  console.log('\n准备支付测试...');
  console.log('接收地址:', receiveAddress);
  console.log('支付金额: 0.001 ETH (测试)');

  const balance = await provider.getBalance(wallet.address);
  console.log('当前余额:', formatEther(balance), 'ETH');

  console.log('\n发送支付...');

  const tx = await wallet.sendTransaction({
    to: receiveAddress,
    value: parseEther('0.001'),
  });

  console.log('✅ 交易已发送:', tx.hash);
  console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

  const receipt = await tx.wait();
  console.log('✅ 交易已确认');

  console.log('\n等待后台处理(30秒)...');
  await new Promise((resolve) => setTimeout(resolve, 30000));

  console.log('\n检查是否创建了DOU...');
  // 这里可以添加检查逻辑
}

async function main() {
  const receiveAddress = await tryAllEndpoints();

  if (receiveAddress) {
    // 找到了接收地址,测试支付
    // await testPayment(receiveAddress);
    console.log('\n找到接收地址,但跳过实际支付(取消注释以执行)');
  } else {
    console.log('\n未能找到接收地址,无法继续');
  }
}

main().catch(console.error);
