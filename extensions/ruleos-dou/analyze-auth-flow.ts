#!/usr/bin/env node
/**
 * 分析网页认证流程
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
};

async function testAuthMethods() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  console.log('测试钱包:', wallet.address);

  // 测试1: 直接调用pre API
  console.log('\n测试 1: 直接调用(无认证)');
  try {
    const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tokenName: 'TestToken',
        tokenSymbol: 'TEST',
        chainId: CONFIG.chainId,
        walletAddress: wallet.address,
      }),
    });

    const data = await response.json();
    console.log('响应:', JSON.stringify(data, null, 2));

    if (data.data?.receiveAddress) {
      console.log('✅ 成功获取 receiveAddress:', data.data.receiveAddress);
      return data.data.receiveAddress;
    }
  } catch (error: any) {
    console.log('失败:', error.message);
  }

  // 测试2: 使用签名认证
  console.log('\n测试 2: 使用消息签名');
  const message = `Sign this message to authenticate with DOU Platform\n\nAddress: ${wallet.address}\nTimestamp: ${Date.now()}`;
  const signature = await wallet.signMessage(message);

  try {
    const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Wallet-Address': wallet.address,
        'X-Wallet-Signature': signature,
        'X-Wallet-Message': message,
      },
      body: JSON.stringify({
        tokenName: 'TestToken',
        tokenSymbol: 'TEST',
        chainId: CONFIG.chainId,
        walletAddress: wallet.address,
      }),
    });

    const data = await response.json();
    console.log('响应:', JSON.stringify(data, null, 2));

    if (data.data?.receiveAddress) {
      console.log('✅ 成功获取 receiveAddress:', data.data.receiveAddress);
      return data.data.receiveAddress;
    }
  } catch (error: any) {
    console.log('失败:', error.message);
  }

  // 测试3: 检查是否需要先连接钱包
  console.log('\n测试 3: 尝试连接钱包 API');
  try {
    const connectResponse = await fetch(`${CONFIG.apiBaseUrl}/api/v1/auth/connect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        address: wallet.address,
        chainId: CONFIG.chainId,
      }),
    });

    console.log('状态码:', connectResponse.status);
    const connectData = await connectResponse.json();
    console.log('响应:', JSON.stringify(connectData, null, 2));
  } catch (error: any) {
    console.log('失败:', error.message);
  }

  // 测试4: 尝试不同的参数格式
  console.log('\n测试 4: 简化参数');
  try {
    const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tokenName: 'TestToken',
        tokenSymbol: 'TEST',
      }),
    });

    const data = await response.json();
    console.log('响应:', JSON.stringify(data, null, 2));

    if (data.data?.receiveAddress) {
      console.log('✅ 成功获取 receiveAddress:', data.data.receiveAddress);
      return data.data.receiveAddress;
    }
  } catch (error: any) {
    console.log('失败:', error.message);
  }

  // 测试5: GET方法
  console.log('\n测试 5: GET 方法');
  try {
    const response = await fetch(
      `${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre?tokenName=TestToken&tokenSymbol=TEST&chainId=${CONFIG.chainId}`
    );

    const data = await response.json();
    console.log('响应:', JSON.stringify(data, null, 2));

    if (data.data?.receiveAddress) {
      console.log('✅ 成功获取 receiveAddress:', data.data.receiveAddress);
      return data.data.receiveAddress;
    }
  } catch (error: any) {
    console.log('失败:', error.message);
  }

  return null;
}

testAuthMethods().catch(console.error);
