#!/usr/bin/env node
/**
 * 测试 pre API 的各种调用方式
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
};

async function testAllMethods() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  console.log('测试钱包:', wallet.address);

  // 准备签名
  const timestamp = Date.now();
  const message = `DOU Platform\nAddress: ${wallet.address}\nTimestamp: ${timestamp}`;
  const signature = await wallet.signMessage(message);

  console.log('\n签名信息:');
  console.log('  消息:', message);
  console.log('  签名:', signature.substring(0, 20) + '...');

  const tests = [
    {
      name: '测试 1: 参数中包含 address 和 signature',
      options: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenName: 'Test1',
          tokenSymbol: 'T1',
          chainId: CONFIG.chainId,
          address: wallet.address,
          signature: signature,
          message: message,
        }),
      },
    },
    {
      name: '测试 2: 参数中只包含 address',
      options: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenName: 'Test2',
          tokenSymbol: 'T2',
          chainId: CONFIG.chainId,
          address: wallet.address,
        }),
      },
    },
    {
      name: '测试 3: 使用 Authorization header',
      options: {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${wallet.address}:${signature}`,
        },
        body: JSON.stringify({
          tokenName: 'Test3',
          tokenSymbol: 'T3',
          chainId: CONFIG.chainId,
        }),
      },
    },
    {
      name: '测试 4: 使用 token header',
      options: {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          token: signature,
          address: wallet.address,
        },
        body: JSON.stringify({
          tokenName: 'Test4',
          tokenSymbol: 'T4',
          chainId: CONFIG.chainId,
        }),
      },
    },
    {
      name: '测试 5: 使用 wallet 参数对象',
      options: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenName: 'Test5',
          tokenSymbol: 'T5',
          chainId: CONFIG.chainId,
          wallet: {
            address: wallet.address,
            signature: signature,
            message: message,
          },
        }),
      },
    },
    {
      name: '测试 6: 使用简化的签名消息',
      options: async () => {
        const simpleMessage = wallet.address;
        const simpleSig = await wallet.signMessage(simpleMessage);
        return {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tokenName: 'Test6',
            tokenSymbol: 'T6',
            chainId: CONFIG.chainId,
            address: wallet.address,
            signature: simpleSig,
          }),
        };
      },
    },
  ];

  for (const test of tests) {
    console.log('\n' + '─'.repeat(80));
    console.log(test.name);
    console.log('─'.repeat(80));

    try {
      const options = typeof test.options === 'function' ? await test.options() : test.options;

      const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, options);

      const data = await response.json();

      console.log('状态码:', response.status);
      console.log('响应:', JSON.stringify(data, null, 2));

      if (data.status === true && data.data?.receiveAddress) {
        console.log('\n✅✅✅ 成功! receiveAddress:', data.data.receiveAddress);
        return data.data.receiveAddress;
      } else if (data.code !== 2001) {
        console.log('⚠️  不同的错误码:', data.code, '-', data.msg);
      }
    } catch (error: any) {
      console.log('❌ 请求失败:', error.message);
    }
  }

  console.log('\n所有测试完成,未找到有效的认证方式');
  return null;
}

testAllMethods().catch(console.error);
