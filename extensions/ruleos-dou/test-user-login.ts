#!/usr/bin/env node
/**
 * 测试 /api/v1/user/login 端点
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
};

async function testUserLogin() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  console.log('钱包:', wallet.address);

  const timestamp = Date.now();
  const message = wallet.address;
  const signature = await wallet.signMessage(message);

  const tests = [
    {
      name: '测试 1: 只有 address',
      body: { address: wallet.address },
    },
    {
      name: '测试 2: address + chainId',
      body: { address: wallet.address, chainId: CONFIG.chainId },
    },
    {
      name: '测试 3: address + signature',
      body: { address: wallet.address, signature },
    },
    {
      name: '测试 4: address + signature + message',
      body: { address: wallet.address, signature, message },
    },
    {
      name: '测试 5: address + signature + chainId',
      body: { address: wallet.address, signature, chainId: CONFIG.chainId },
    },
    {
      name: '测试 6: 完整参数',
      body: {
        address: wallet.address,
        signature,
        message,
        chainId: CONFIG.chainId,
        timestamp,
      },
    },
    {
      name: '测试 7: wallet 字段',
      body: { wallet: wallet.address },
    },
    {
      name: '测试 8: walletAddress 字段',
      body: { walletAddress: wallet.address },
    },
    {
      name: '测试 9: 使用 nonce',
      body: async () => {
        // 先尝试获取 nonce
        try {
          const nonceResp = await fetch(`${CONFIG.apiBaseUrl}/api/v1/user/nonce?address=${wallet.address}`);
          const nonceData = await nonceResp.json();
          if (nonceData.nonce) {
            const nonceSig = await wallet.signMessage(nonceData.nonce);
            return {
              address: wallet.address,
              signature: nonceSig,
              nonce: nonceData.nonce,
            };
          }
        } catch (e) {}
        return null;
      },
    },
  ];

  for (const test of tests) {
    console.log('\n' + '─'.repeat(80));
    console.log(test.name);

    try {
      const body = typeof test.body === 'function' ? await test.body() : test.body;

      if (!body) {
        console.log('⏭  跳过');
        continue;
      }

      const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/user/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      console.log('状态码:', response.status);
      console.log('响应:', JSON.stringify(data, null, 2));

      if (data.status === true && (data.token || data.data?.token || data.data?.accessToken)) {
        console.log('\n✅✅✅ 登录成功!');
        console.log('Token:', data.token || data.data?.token || data.data?.accessToken);
        return data;
      } else if (data.code !== 201 && data.code !== 2001) {
        console.log('⚠️  不同的错误:', data.code, '-', data.msg);
      }
    } catch (error: any) {
      console.log('❌ 请求失败:', error.message);
    }
  }

  console.log('\n所有测试完成');
  return null;
}

testUserLogin().catch(console.error);
