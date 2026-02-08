#!/usr/bin/env node
/**
 * 使用正确的签名格式创建 DOU
 * 签名消息: chainId-地址小写-1999999999
 */

import { Wallet, JsonRpcProvider, parseEther, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
  expireTime: 1999999999, // 固定过期时间
  rpcUrl: 'https://rpc-testnet.ruleos.com',
};

async function createDOU() {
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

  // 签名消息: chainId-地址小写-过期时间
  const addressLower = wallet.address.toLowerCase();
  const message = `${CONFIG.chainId}-${addressLower}-${CONFIG.expireTime}`;

  console.log('\n签名消息:', message);

  const signature = await wallet.signMessage(message);

  console.log('签名:', signature);

  // Token信息
  const tokenName = 'APITest' + Date.now().toString().slice(-4);
  const tokenSymbol = 'API' + Date.now().toString().slice(-4);

  console.log('\nToken 名称:', tokenName);
  console.log('Token 符号:', tokenSymbol);

  // 步骤1: 调用 pre API 获取 receiveAddress
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 1: 调用 pre API 获取 receiveAddress');
  console.log('═'.repeat(80));

  const requestBody = {
    tokenName,
    tokenSymbol,
    chainId: CONFIG.chainId,
  };

  console.log('\n请求体:', JSON.stringify(requestBody, null, 2));

  // 尝试多种可能的header格式
  const headerVariants = [
    {
      name: 'Variant 1: address + sign',
      headers: {
        'Content-Type': 'application/json',
        address: addressLower,
        sign: signature,
      },
    },
    {
      name: 'Variant 2: wallet-address + signature',
      headers: {
        'Content-Type': 'application/json',
        'wallet-address': addressLower,
        signature: signature,
      },
    },
    {
      name: 'Variant 3: Authorization',
      headers: {
        'Content-Type': 'application/json',
        Authorization: signature,
        address: addressLower,
      },
    },
  ];

  let receiveAddress = null;

  for (const variant of headerVariants) {
    console.log('\n尝试', variant.name);
    console.log('Headers:', JSON.stringify(variant.headers, null, 2));

    try {
      const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
        method: 'POST',
        headers: variant.headers,
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      console.log('状态码:', response.status);
      console.log('响应:', JSON.stringify(data, null, 2));

      if (data.status === true && data.data?.receiveAddress) {
        receiveAddress = data.data.receiveAddress;
        console.log('\n✅ 成功获取 receiveAddress:', receiveAddress);
        break;
      } else if (data.code !== 2001) {
        console.log('⚠️  不同的错误码:', data.code, '-', data.msg);
      }
    } catch (error: any) {
      console.log('❌ 请求失败:', error.message);
    }
  }

  if (!receiveAddress) {
    console.log('\n❌ 未能获取 receiveAddress,所有header变体均失败');
    return;
  }

  // 步骤2: 转账
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 2: 转账到 receiveAddress');
  console.log('═'.repeat(80));

  console.log('转账金额: 0.01 ETH');

  const tx = await walletWithProvider.sendTransaction({
    to: receiveAddress,
    value: parseEther('0.01'),
  });

  console.log('\n✅ 转账交易:', tx.hash);
  console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

  console.log('\n等待确认...');
  const receipt = await tx.wait();

  console.log('✅ 转账已确认,区块号:', receipt?.blockNumber);

  // 步骤3: 调用 launch
  console.log('\n' + '═'.repeat(80));
  console.log('步骤 3: 调用 launch API');
  console.log('═'.repeat(80));

  console.log('等待后台处理...');
  await new Promise((resolve) => setTimeout(resolve, 5000));

  const launchResponse = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      address: addressLower,
      sign: signature,
    },
    body: JSON.stringify({
      tokenName,
      tokenSymbol,
      chainId: CONFIG.chainId,
      hash: tx.hash,
    }),
  });

  const launchData = await launchResponse.json();

  console.log('\n状态码:', launchResponse.status);
  console.log('响应:', JSON.stringify(launchData, null, 2));

  if (launchData.status === true) {
    console.log('\n' + '═'.repeat(80));
    console.log('🎉 DOU 创建成功!');
    console.log('═'.repeat(80));

    console.log('\nToken:', tokenName, '/', tokenSymbol);
    console.log('转账交易:', tx.hash);
    console.log('\n访问: https://dou-testnet.ruleos.com');
  } else {
    console.log('\n❌ 创建失败:', launchData.msg);
  }
}

createDOU().catch(console.error);
