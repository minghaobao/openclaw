#!/usr/bin/env node
/**
 * 研究 launch/pre 接口：请求格式与响应
 * 流程：POST .../launch/pre → 取 receiveAddress → 向该地址转 10 ETH → 后台发射 DOU（几分钟）
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const API_BASE = 'https://dou-testnet.ruleos.com';
const CHAIN_ID = 801;

async function main() {
  const walletPath = '.test-wallet.json';
  let wallet: Wallet;
  try {
    const walletData = JSON.parse(readFileSync(walletPath, 'utf-8'));
    wallet = new Wallet(walletData.privateKey);
  } catch {
    console.log('未找到 .test-wallet.json，仅测试无钱包参数的请求');
    wallet = null!;
  }

  const tokenName = 'Research' + Date.now().toString().slice(-6);
  const tokenSymbol = 'R' + Date.now().toString().slice(-4);

  const tests: Array<{ name: string; run: () => Promise<unknown> }> = [];

  // 1. 无认证，仅 body
  tests.push({
    name: '1. POST body only (tokenName, tokenSymbol, chainId)',
    run: async () => {
      const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokenName, tokenSymbol, chainId: CHAIN_ID }),
      });
      const data = await res.json();
      return { status: res.status, data };
    },
  });

  // 2. 带 Referer / Origin（模拟从 deploy 页面发请求）
  tests.push({
    name: '2. + Referer & Origin (deploy page)',
    run: async () => {
      const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Referer: `${API_BASE}/deploy`,
          Origin: API_BASE,
          'User-Agent':
            'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        },
        body: JSON.stringify({ tokenName, tokenSymbol, chainId: CHAIN_ID }),
      });
      const data = await res.json();
      return { status: res.status, data };
    },
  });

  if (wallet) {
    const message = `Create DOU: ${tokenName}\nTimestamp: ${Date.now()}`;
    const signature = await wallet.signMessage(message);

    // 3. body 含 wallet 信息 + 自定义头
    tests.push({
      name: '3. + wallet in body (walletAddress, message, signature)',
      run: async () => {
        const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Referer: `${API_BASE}/deploy`,
            Origin: API_BASE,
            'X-Wallet-Address': wallet.address,
            'X-Wallet-Signature': signature,
          },
          body: JSON.stringify({
            tokenName,
            tokenSymbol,
            chainId: CHAIN_ID,
            walletAddress: wallet.address,
            address: wallet.address,
            message,
            signature,
          }),
        });
        const data = await res.json();
        return { status: res.status, data };
      },
    });

    // 4. 与扩展中 launchPre 完全一致
    tests.push({
      name: '4. Same as extension launchPre (body + X-Wallet-* headers)',
      run: async () => {
        const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: 'undefined',
            'User-Agent':
              'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
            Referer: `${API_BASE}/deploy`,
            'X-Wallet-Address': wallet.address,
            'X-Wallet-Signature': signature,
          },
          body: JSON.stringify({
            tokenName,
            tokenSymbol,
            chainId: CHAIN_ID,
            walletAddress: wallet.address,
            address: wallet.address,
            message,
            signature,
          }),
        });
        const data = await res.json();
        return { status: res.status, data };
      },
    });

    // 5. 先访问 /deploy 取 Cookie，再带 Cookie 调 launch/pre
    tests.push({
      name: '5. Cookie from GET /deploy + POST launch/pre (body: tokenName, symbol, chainId)',
      run: async () => {
        const getRes = await fetch(`${API_BASE}/deploy`, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          },
        });
        const setCookie = getRes.headers.get('set-cookie');
        const cookie = setCookie
          ? setCookie
              .split(',')
              .map((c) => c.split(';')[0].trim())
              .join('; ')
          : '';
        const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Referer: `${API_BASE}/deploy`,
            Origin: API_BASE,
            ...(cookie ? { Cookie: cookie } : {}),
          },
          body: JSON.stringify({ tokenName, tokenSymbol, chainId: CHAIN_ID }),
        });
        const data = await res.json();
        return { status: res.status, cookieLength: cookie.length, data };
      },
    });

    // 6. auth/login 取 token，再 Authorization: Bearer 调 launch/pre
    tests.push({
      name: '6. auth/login (address,signature,message) → Bearer token → launch/pre',
      run: async () => {
        const loginRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            address: wallet.address,
            signature,
            message,
          }),
        });
        const loginData = await loginRes.json();
        const token =
          loginData?.data?.token ?? loginData?.token ?? loginData?.data?.accessToken;
        if (!token) {
          return { loginStatus: loginRes.status, loginData, launchPre: 'no token, skip' };
        }
        const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            Referer: `${API_BASE}/deploy`,
          },
          body: JSON.stringify({ tokenName, tokenSymbol, chainId: CHAIN_ID }),
        });
        const data = await res.json();
        return { status: res.status, data };
      },
    });

    // 7. user/login 取 token，再 Bearer 调 launch/pre
    tests.push({
      name: '7. user/login (address,signature,message) → Bearer token → launch/pre',
      run: async () => {
        const loginRes = await fetch(`${API_BASE}/api/v1/user/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            address: wallet.address,
            signature,
            message,
          }),
        });
        const loginData = await loginRes.json();
        const token =
          loginData?.data?.token ?? loginData?.token ?? loginData?.data?.accessToken;
        if (!token) {
          return { loginStatus: loginRes.status, loginData, launchPre: 'no token, skip' };
        }
        const res = await fetch(`${API_BASE}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            Referer: `${API_BASE}/deploy`,
          },
          body: JSON.stringify({ tokenName, tokenSymbol, chainId: CHAIN_ID }),
        });
        const data = await res.json();
        return { status: res.status, data };
      },
    });
  }

  console.log('═'.repeat(60));
  console.log('launch/pre 接口测试');
  console.log('═'.repeat(60));
  if (wallet) console.log('钱包:', wallet.address);
  console.log('');

  for (const t of tests) {
    console.log('─'.repeat(60));
    console.log(t.name);
    console.log('─'.repeat(60));
    try {
      const result = await t.run();
      console.log(JSON.stringify(result, null, 2));
      const data = (result as { data?: { receiveAddress?: string; code?: number; msg?: string } }).data;
      if (data?.receiveAddress) {
        console.log('\n>>> receiveAddress:', data.receiveAddress);
        console.log('>>> 向该地址转 10 ETH 后，后台将发射 DOU（约几分钟）');
      } else if (data?.code !== undefined && data.code !== 200) {
        console.log('\n>>> 业务码:', data.code, data.msg ?? '');
      }
    } catch (e: unknown) {
      console.log('请求异常:', e instanceof Error ? e.message : e);
    }
    console.log('');
  }

  console.log('═'.repeat(60));
  console.log('测试结束');
  console.log('═'.repeat(60));
}

main().catch(console.error);
