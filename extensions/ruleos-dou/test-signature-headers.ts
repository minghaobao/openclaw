#!/usr/bin/env node
/**
 * 测试不同的签名header格式
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
};

async function testSignatureHeaders() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  const addressLower = wallet.address.toLowerCase();
  const expireTime = Math.floor(Date.now() / 1000) + 86400;
  const message = `${CONFIG.chainId}-${addressLower}-${expireTime}`;
  const signature = await wallet.signMessage(message);

  console.log('钱包:', wallet.address);
  console.log('签名消息:', message);
  console.log('签名:', signature.substring(0, 30) + '...\n');

  const tests = [
    {
      name: '测试 1: wallet-address + signature',
      headers: {
        'Content-Type': 'application/json',
        'wallet-address': addressLower,
        signature: signature,
      },
    },
    {
      name: '测试 2: Wallet-Address + Signature (首字母大写)',
      headers: {
        'Content-Type': 'application/json',
        'Wallet-Address': addressLower,
        Signature: signature,
      },
    },
    {
      name: '测试 3: X-Wallet-Address + X-Signature',
      headers: {
        'Content-Type': 'application/json',
        'X-Wallet-Address': addressLower,
        'X-Signature': signature,
      },
    },
    {
      name: '测试 4: address + sign',
      headers: {
        'Content-Type': 'application/json',
        address: addressLower,
        sign: signature,
      },
    },
    {
      name: '测试 5: Authorization Bearer',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${signature}`,
        address: addressLower,
      },
    },
    {
      name: '测试 6: token header',
      headers: {
        'Content-Type': 'application/json',
        token: signature,
        address: addressLower,
      },
    },
    {
      name: '测试 7: wallet + sign',
      headers: {
        'Content-Type': 'application/json',
        wallet: addressLower,
        sign: signature,
      },
    },
    {
      name: '测试 8: 参数中包含签名信息',
      headers: {
        'Content-Type': 'application/json',
      },
      body: {
        tokenName: 'Test',
        tokenSymbol: 'TEST',
        chainId: CONFIG.chainId,
        walletAddress: addressLower,
        signature: signature,
        message: message,
      },
    },
  ];

  for (const test of tests) {
    console.log('─'.repeat(80));
    console.log(test.name);

    try {
      const body = test.body || {
        tokenName: 'Test',
        tokenSymbol: 'TEST',
        chainId: CONFIG.chainId,
      };

      const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers: test.headers,
        body: JSON.stringify(body),
      });

      const data = await response.json();

      console.log('状态:', response.status);
      console.log('响应:', JSON.stringify(data, null, 2));

      if (data.status === true && data.data?.receiveAddress) {
        console.log('\n✅✅✅ 成功! receiveAddress:', data.data.receiveAddress);
        return { test, data };
      } else if (data.code !== 2001) {
        console.log('⚠️  不同的错误码:', data.code);
      }
    } catch (error: any) {
      console.log('❌ 请求失败:', error.message);
    }

    console.log();
  }

  console.log('所有测试完成');
}

testSignatureHeaders().catch(console.error);
