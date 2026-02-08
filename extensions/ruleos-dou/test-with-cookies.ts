#!/usr/bin/env node
/**
 * 使用 cookies 测试 API
 */

import { Wallet } from 'ethers';
import { readFileSync, writeFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
};

async function getCookiesFromBrowser() {
  console.log('步骤 1: 访问网站获取 cookies');

  // 首先访问主页,获取初始cookies
  const homeResponse = await fetch(CONFIG.apiBaseUrl + '/deploy');
  const setCookies = homeResponse.headers.get('set-cookie');

  console.log('Set-Cookie header:', setCookies);

  // 提取cookies
  let cookies = '';
  if (setCookies) {
    // 解析 set-cookie header
    cookies = setCookies
      .split(',')
      .map((c) => c.split(';')[0])
      .join('; ');
  }

  return cookies;
}

async function testWithSession() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  console.log('\n钱包:', wallet.address);

  // 获取 cookies
  const cookies = await getCookiesFromBrowser();
  console.log('\nCookies:', cookies || '(无)');

  // 准备签名
  const message = wallet.address;
  const signature = await wallet.signMessage(message);

  // 测试不同的请求组合
  const tests = [
    {
      name: '使用 Cookie',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookies,
      },
      body: {
        tokenName: 'CookieTest',
        tokenSymbol: 'CTEST',
        chainId: CONFIG.chainId,
      },
    },
    {
      name: '使用 Cookie + Origin + Referer',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookies,
        Origin: CONFIG.apiBaseUrl,
        Referer: CONFIG.apiBaseUrl + '/deploy',
      },
      body: {
        tokenName: 'CookieTest2',
        tokenSymbol: 'CTEST2',
        chainId: CONFIG.chainId,
      },
    },
    {
      name: '模拟浏览器完整请求头',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookies,
        Origin: CONFIG.apiBaseUrl,
        Referer: CONFIG.apiBaseUrl + '/deploy',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-origin',
      },
      body: {
        tokenName: 'BrowserTest',
        tokenSymbol: 'BTEST',
        chainId: CONFIG.chainId,
        address: wallet.address,
        signature: signature,
      },
    },
  ];

  for (const test of tests) {
    console.log('\n' + '─'.repeat(80));
    console.log(test.name);

    try {
      const response = await fetch(CONFIG.apiBaseUrl + '/api/v1/organization/token/launch/pre', {
        method: 'POST',
        headers: test.headers as any,
        body: JSON.stringify(test.body),
      });

      const data = await response.json();

      console.log('状态码:', response.status);
      console.log('响应:', JSON.stringify(data, null, 2));

      if (data.status === true && data.data?.receiveAddress) {
        console.log('\n✅✅✅ 成功! receiveAddress:', data.data.receiveAddress);

        // 保存结果
        writeFileSync(
          'receive-address.json',
          JSON.stringify(
            {
              receiveAddress: data.data.receiveAddress,
              timestamp: Date.now(),
              test: test.name,
            },
            null,
            2
          )
        );

        return data.data.receiveAddress;
      }
    } catch (error: any) {
      console.log('❌ 请求失败:', error.message);
    }
  }

  console.log('\n所有测试完成');
  return null;
}

testWithSession().catch(console.error);
