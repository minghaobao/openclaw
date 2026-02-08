#!/usr/bin/env node
/**
 * 发现认证相关的 API 端点
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
};

async function discoverEndpoints() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  console.log('钱包:', wallet.address);

  // 准备签名
  const message = wallet.address;
  const signature = await wallet.signMessage(message);

  // 常见的认证端点
  const authEndpoints = [
    '/api/v1/auth/login',
    '/api/v1/auth/connect',
    '/api/v1/auth/wallet',
    '/api/v1/auth/signature',
    '/api/v1/auth/nonce',
    '/api/v1/user/login',
    '/api/v1/user/connect',
    '/api/v1/wallet/connect',
    '/api/v1/wallet/login',
    '/api/v1/organization/auth',
    '/api/v1/organization/login',
    '/api/v1/organization/connect',
  ];

  console.log('\n测试认证端点...\n');

  for (const endpoint of authEndpoints) {
    try {
      const response = await fetch(CONFIG.apiBaseUrl + endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: wallet.address,
          signature: signature,
          message: message,
          chainId: CONFIG.chainId,
        }),
      });

      const data = await response.json();

      if (response.status !== 404) {
        console.log(`\n✓ ${endpoint}`);
        console.log(`  状态码: ${response.status}`);
        console.log(`  响应:`, JSON.stringify(data, null, 2).substring(0, 200));

        if (data.token || data.data?.token || data.data?.accessToken) {
          console.log('  ✅✅✅ 找到 token!');
          return { endpoint, data };
        }
      }
    } catch (error: any) {
      // 忽略错误
    }
  }

  console.log('\n尝试 GET 请求获取 nonce...\n');

  // 有些系统需要先获取 nonce,然后签名 nonce
  const nonceEndpoints = [
    `/api/v1/auth/nonce?address=${wallet.address}`,
    `/api/v1/auth/challenge?address=${wallet.address}`,
    `/api/v1/wallet/nonce?address=${wallet.address}`,
    `/api/v1/organization/nonce?address=${wallet.address}`,
  ];

  for (const endpoint of nonceEndpoints) {
    try {
      const response = await fetch(CONFIG.apiBaseUrl + endpoint);
      const data = await response.json();

      if (response.status === 200 && data.nonce) {
        console.log(`\n✓ ${endpoint}`);
        console.log(`  Nonce:`, data.nonce);

        // 签名 nonce
        const nonceSig = await wallet.signMessage(data.nonce);

        // 尝试登录
        const loginResponse = await fetch(CONFIG.apiBaseUrl + '/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            address: wallet.address,
            signature: nonceSig,
            nonce: data.nonce,
          }),
        });

        const loginData = await loginResponse.json();
        console.log('  登录响应:', JSON.stringify(loginData, null, 2));

        if (loginData.token || loginData.data?.token) {
          console.log('  ✅✅✅ 登录成功!');
          return { endpoint, data: loginData };
        }
      }
    } catch (error: any) {
      // 忽略错误
    }
  }

  console.log('\n未找到有效的认证端点');
  return null;
}

discoverEndpoints().catch(console.error);
