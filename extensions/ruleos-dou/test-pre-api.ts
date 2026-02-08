#!/usr/bin/env node
/**
 * 测试 pre API 的不同调用方式
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const API_BASE = 'https://dou-testnet.ruleos.com';

async function testPreAPI() {
  const walletData = JSON.parse(readFileSync('.test-wallet.json', 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  const tokenName = 'TestDOU' + Date.now().toString().slice(-4);

  console.log('测试 1: 无认证');
  let response = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tokenName,
      tokenSymbol: tokenName,
      chainId: 801,
    }),
  });
  console.log('状态:', response.status);
  console.log('响应:', await response.text());

  console.log('\n测试 2: 带钱包地址');
  response = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tokenName,
      tokenSymbol: tokenName,
      chainId: 801,
      address: walletData.address,
    }),
  });
  console.log('状态:', response.status);
  console.log('响应:', await response.text());

  console.log('\n测试 3: GET 方法');
  response = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre?tokenName=${tokenName}&chainId=801`, {
    method: 'GET',
  });
  console.log('状态:', response.status);
  console.log('响应:', await response.text());

  console.log('\n测试 4: 带 Cookie (模拟登录)');
  const message = `Login: ${walletData.address}`;
  const signature = await wallet.signMessage(message);

  response = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `wallet=${walletData.address}; signature=${signature}`,
    },
    body: JSON.stringify({
      tokenName,
      tokenSymbol: tokenName,
      chainId: 801,
    }),
  });
  console.log('状态:', response.status);
  console.log('响应:', await response.text());

  console.log('\n测试 5: 尝试登录 API');
  response = await fetch(`${API_BASE}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      address: walletData.address,
      signature,
      message,
    }),
  });
  console.log('状态:', response.status);
  const loginText = await response.text();
  console.log('响应:', loginText);

  try {
    const loginData = JSON.parse(loginText);
    if (loginData.data?.token) {
      console.log('\n测试 6: 使用登录 token');
      response = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${loginData.data.token}`,
        },
        body: JSON.stringify({
          tokenName,
          tokenSymbol: tokenName,
          chainId: 801,
        }),
      });
      console.log('状态:', response.status);
      console.log('响应:', await response.text());
    }
  } catch (e) {
    // 不是 JSON
  }

  console.log('\n测试 7: 查看其他可能的 API');
  const apis = [
    '/api/v1/organization/create',
    '/api/v1/organization/token/create',
    '/api/v1/organization/token/launch',
    '/api/v1/organization/deploy',
  ];

  for (const api of apis) {
    response = await fetch(`${API_BASE}${api}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tokenName,
        tokenSymbol: tokenName,
        chainId: 801,
      }),
    });
    console.log(`\n${api}:`);
    console.log('状态:', response.status);
    const text = await response.text();
    console.log('响应:', text.substring(0, 200));
  }
}

testPreAPI().catch(console.error);
