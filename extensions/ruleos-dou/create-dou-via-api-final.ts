#!/usr/bin/env node
/**
 * 使用正确的签名格式调用 API 创建 DOU
 */

import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
  rpcUrl: 'https://rpc-testnet.ruleos.com',
};

async function createDOUViaAPI() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const walletWithProvider = wallet.connect(provider);

  console.log('═'.repeat(80));
  console.log('通过 API 创建 DOU');
  console.log('═'.repeat(80));

  console.log('\n钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('余额:', formatEther(balance), 'ETH');

  // 生成签名消息: chainId-地址小写-过期时间
  const addressLower = wallet.address.toLowerCase();
  const expireTime = Math.floor(Date.now() / 1000) + 86400; // 24小时后过期
  const message = `${CONFIG.chainId}-${addressLower}-${expireTime}`;

  console.log('\n签名消息:', message);

  // 签名
  const signature = await wallet.signMessage(message);

  console.log('签名:', signature.substring(0, 20) + '...');

  // Token信息
  const tokenName = 'APITest' + Date.now().toString().slice(-4);
  const tokenSymbol = 'API' + Date.now().toString().slice(-4);

  console.log('\nToken 名称:', tokenName);
  console.log('Token 符号:', tokenSymbol);

  // 步骤1: 调用 pre API 获取 receiveAddress
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 1: 获取 receiveAddress');
  console.log('═'.repeat(80));

  try {
    const preResponse = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'wallet-address': addressLower,
        signature: signature,
      },
      body: JSON.stringify({
        tokenName,
        tokenSymbol,
        chainId: CONFIG.chainId,
      }),
    });

    const preData = await preResponse.json();

    console.log('响应状态:', preResponse.status);
    console.log('响应数据:', JSON.stringify(preData, null, 2));

    if (!preData.status || !preData.data?.receiveAddress) {
      console.log('❌ 未获取到 receiveAddress');
      console.log('错误:', preData.msg || preData.message);
      return;
    }

    const receiveAddress = preData.data.receiveAddress;
    console.log('\n✅ 获取到 receiveAddress:', receiveAddress);

    // 步骤2: 转账到 receiveAddress
    console.log('\n' + '═'.repeat(80));
    console.log('步骤 2: 转账到 receiveAddress');
    console.log('═'.repeat(80));

    console.log('转账金额: 0.01 ETH');

    const tx = await walletWithProvider.sendTransaction({
      to: receiveAddress,
      value: parseEther('0.01'),
    });

    console.log('\n✅ 转账交易已发送:', tx.hash);
    console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

    console.log('\n等待确认...');
    const receipt = await tx.wait();

    console.log('✅ 转账已确认,区块号:', receipt?.blockNumber);

    // 步骤3: 调用 launch API
    console.log('\n' + '═'.repeat(80));
    console.log('步骤 3: 调用 launch API 创建 DOU');
    console.log('═'.repeat(80));

    console.log('等待几秒让后台处理转账...');
    await new Promise((resolve) => setTimeout(resolve, 5000));

    const launchResponse = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'wallet-address': addressLower,
        signature: signature,
      },
      body: JSON.stringify({
        tokenName,
        tokenSymbol,
        chainId: CONFIG.chainId,
        hash: tx.hash,
      }),
    });

    const launchData = await launchResponse.json();

    console.log('\n响应状态:', launchResponse.status);
    console.log('响应数据:', JSON.stringify(launchData, null, 2));

    if (launchData.status) {
      console.log('\n' + '═'.repeat(80));
      console.log('🎉 DOU 创建成功!');
      console.log('═'.repeat(80));

      console.log('\nToken 名称:', tokenName);
      console.log('Token 符号:', tokenSymbol);
      console.log('转账交易:', tx.hash);
      console.log('\n等待几分钟后访问 https://dou-testnet.ruleos.com 查看新 DOU');
    } else {
      console.log('\n❌ 创建失败:', launchData.msg || launchData.message);
    }
  } catch (error: any) {
    console.log('\n❌ 错误:', error.message);
    throw error;
  }
}

createDOUViaAPI().catch(console.error);
