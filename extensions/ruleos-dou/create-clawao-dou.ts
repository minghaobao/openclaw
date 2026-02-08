#!/usr/bin/env node
/**
 * 创建 ClawAO DOU 项目
 */

import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801,
  sourcePrivateKey: '0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955',
  projectName: 'ClawAO',
  projectSymbol: 'CLAW',
  amount: 10, // ETH
};

async function buildAuthHeaders(wallet: Wallet) {
  const addressLower = wallet.address.toLowerCase();
  const expireTime = Math.floor(Date.now() / 1000) + 3600;
  const message = `${CONFIG.chainId}-${addressLower}-${expireTime}`;
  const signature = await wallet.signMessage(message);

  const tokenObj = {
    type: 'Wallet',
    token: '',
    chainId: CONFIG.chainId,
    address: addressLower,
    expireTime,
    signature,
  };

  return {
    'Content-Type': 'application/json',
    chainId: String(CONFIG.chainId),
    token: JSON.stringify(tokenObj),
    admin: JSON.stringify(tokenObj),
    locale: 'zh_CN',
  };
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  try {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║            创建 ClawAO DOU 项目                             ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // 1. 连接网络
    console.log('📡 连接到 RuleOS 测试网络...');
    const provider = new JsonRpcProvider(CONFIG.rpcUrl);
    const wallet = new Wallet(CONFIG.sourcePrivateKey, provider);
    const walletWithProvider = wallet.connect(provider);

    console.log(`✅ 钱包: ${wallet.address}\n`);

    // 2. 检查余额
    console.log('💰 检查账户余额...');
    const balance = await provider.getBalance(wallet.address);
    const balanceEth = formatEther(balance);

    console.log(`   余额: ${balanceEth} ETH\n`);

    if (balance < parseEther(CONFIG.amount.toString())) {
      throw new Error(`余额不足: 需要 ${CONFIG.amount} ETH，当前 ${balanceEth} ETH`);
    }

    // 3. 构建认证 headers
    console.log('🔐 构建认证 headers...');
    const headers = await buildAuthHeaders(wallet);
    console.log('✅ 认证 headers 已构建\n');

    // 4. 调用 launch/pre
    console.log('📋 调用 launch/pre 获取接收地址...');
    const preUrl = `${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`;

    const preRes = await fetch(preUrl, {
      method: 'POST',
      headers: {
        ...headers,
        'Referer': `${CONFIG.apiBaseUrl}/deploy`,
      },
      body: JSON.stringify({
        tokenName: CONFIG.projectName,
        tokenSymbol: CONFIG.projectSymbol,
        chainId: CONFIG.chainId,
        walletAddress: wallet.address,
        address: wallet.address,
      }),
    });

    console.log(`   状态码: ${preRes.status}`);

    const preData = await preRes.json() as any;
    console.log(`   响应:`, JSON.stringify(preData, null, 2).slice(0, 500));

    if (!preRes.ok || !preData.status || !preData.data?.receiveAddress) {
      throw new Error(`❌ launch/pre 失败: ${preData.msg || preRes.statusText}`);
    }

    const { receiveAddress, fee } = preData.data;
    console.log(`✅ 接收地址: ${receiveAddress}`);
    console.log(`   转账金额: ${formatEther(fee)} ETH\n`);

    // 5. 转账
    console.log('💸 转账到接收地址...');
    const tx = await walletWithProvider.sendTransaction({
      to: receiveAddress,
      value: parseEther(CONFIG.amount.toString()),
    });

    console.log(`✅ 交易已提交: ${tx.hash}`);
    console.log('⏳ 等待确认...\n');

    const receipt = await tx.wait();
    console.log(`✅ 交易已确认，块号: ${receipt?.blockNumber}\n`);

    // 6. 调用 launch API
    console.log('🚀 调用 launch API...');
    await sleep(3000);

    const launchUrl = `${CONFIG.apiBaseUrl}/api/v1/organization/token/launch`;
    const launchBody = {
      receiveAddress,
      payHash: receipt?.hash || tx.hash,
      chainId: CONFIG.chainId,
      ticker: CONFIG.projectSymbol,
      douNetEnabled: false,
      douNetId: 0,
      swapInTokenType: 'NATIVE',
      competitionId: 0,
      postId: 0,
    };

    const launchRes = await fetch(launchUrl, {
      method: 'POST',
      headers: {
        ...headers,
        'Referer': `${CONFIG.apiBaseUrl}/deploy`,
      },
      body: JSON.stringify(launchBody),
    });

    const launchData = await launchRes.json() as any;
    console.log(`   状态码: ${launchRes.status}`);
    console.log(`   响应:`, JSON.stringify(launchData, null, 2).slice(0, 500));

    if (launchData.status) {
      console.log('\n✅ launch API 返回成功\n');
    } else {
      console.log(`\n⚠️ launch API 返回: ${launchData.msg}\n`);
    }

    // 7. 等待并验证
    console.log('⏳ 等待 20 秒后查询 DOU 列表...');
    await sleep(20000);

    const listUrl = `${CONFIG.apiBaseUrl}/api/v1/organization/list?chainId=${CONFIG.chainId}&page=1&pageSize=10`;
    const listRes = await fetch(listUrl, {
      method: 'GET',
      headers,
    });

    const listData = await listRes.json() as any;

    if (listData.status && listData.data?.list) {
      const found = listData.data.list.find((item: any) =>
        item.tokenName === CONFIG.projectName ||
        item.tokenSymbol === CONFIG.projectSymbol ||
        item.name === CONFIG.projectName
      );

      if (found) {
        console.log('╔════════════════════════════════════════════════════════════╗');
        console.log('║                   🎉 DOU 创建成功！                        ║');
        console.log('╚════════════════════════════════════════════════════════════╝\n');

        console.log('📋 项目信息:');
        console.log(`   名称: ${found.name || found.tokenName}`);
        console.log(`   符号: ${found.tokenSymbol}`);
        console.log(`   代码: ${found.code}`);
        console.log(`   ID: ${found.id}`);
        console.log(`   Token: ${found.tokenLaunchInfo?.token || 'N/A'}`);
        console.log(`   状态: ${found.tokenLaunchInfo?.status || 'pending'}`);
      } else {
        console.log('⚠️ 列表中未找到 ClawAO（可能需要更多时间处理）');
        console.log('请访问 https://dou-testnet.ruleos.com 查看\n');
      }
    }

  } catch (error) {
    console.error('\n❌ 创建失败!');
    console.error(`错误: ${(error as Error).message}\n`);
    process.exit(1);
  }
}

main();
