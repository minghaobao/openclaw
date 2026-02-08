#!/usr/bin/env node
/**
 * 测试不同的签名消息格式
 */

import { Wallet } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
};

async function testMessageFormats() {
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);

  const addressLower = wallet.address.toLowerCase();
  const addressOriginal = wallet.address;
  const expireTime = Math.floor(Date.now() / 1000) + 86400;
  const expireTimeLong = 1999999999; // 用户示例中的过期时间

  console.log('钱包:', wallet.address);
  console.log('钱包(小写):', addressLower);
  console.log('过期时间:', expireTime);
  console.log('过期时间(长期):', expireTimeLong, '\n');

  const messageFormats = [
    { name: '格式 1: chainId-地址小写-过期时间', msg: `${CONFIG.chainId}-${addressLower}-${expireTime}` },
    {
      name: '格式 2: chainId-地址小写-长期过期',
      msg: `${CONFIG.chainId}-${addressLower}-${expireTimeLong}`,
    },
    { name: '格式 3: chainId-原始地址-过期时间', msg: `${CONFIG.chainId}-${addressOriginal}-${expireTime}` },
    { name: '格式 4: 只有地址小写', msg: addressLower },
    { name: '格式 5: 只有原始地址', msg: addressOriginal },
    { name: '格式 6: chainId-地址(无0x)-过期', msg: `${CONFIG.chainId}-${addressLower.substring(2)}-${expireTime}` },
    {
      name: '格式 7: 标准EIP-4361格式',
      msg: `dou-testnet.ruleos.com wants you to sign in with your Ethereum account:\n${addressOriginal}\n\nSign in with Ethereum to the app.\n\nURI: https://dou-testnet.ruleos.com\nVersion: 1\nChain ID: ${CONFIG.chainId}\nNonce: ${Date.now()}\nIssued At: ${new Date().toISOString()}`,
    },
    {
      name: '格式 8: 简单文本',
      msg: `Sign this message to authenticate\nAddress: ${addressOriginal}\nChainId: ${CONFIG.chainId}\nTimestamp: ${expireTime}`,
    },
  ];

  for (const format of messageFormats) {
    console.log('─'.repeat(80));
    console.log(format.name);
    console.log('消息:', format.msg.substring(0, 100) + (format.msg.length > 100 ? '...' : ''));

    try {
      const signature = await wallet.signMessage(format.msg);
      console.log('签名:', signature.substring(0, 30) + '...');

      // 尝试多种header组合
      const headerVariants = [
        { 'wallet-address': addressLower, signature },
        { address: addressLower, sign: signature },
        { token: signature, address: addressLower },
      ];

      for (let i = 0; i < headerVariants.length; i++) {
        const response = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/launch/pre`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...headerVariants[i],
          },
          body: JSON.stringify({
            tokenName: 'Test',
            tokenSymbol: 'TEST',
            chainId: CONFIG.chainId,
          }),
        });

        const data = await response.json();

        if (data.status === true && data.data?.receiveAddress) {
          console.log(`\n✅✅✅ 成功! (header变体 ${i + 1})`);
          console.log('receiveAddress:', data.data.receiveAddress);
          console.log('Header:', JSON.stringify(headerVariants[i], null, 2));
          return { format, headers: headerVariants[i], data };
        } else if (data.code !== 2001) {
          console.log(`Header变体 ${i + 1}: 错误码 ${data.code} - ${data.msg}`);
        }
      }

      console.log('结果: 所有header变体均失败 (2001)');
    } catch (error: any) {
      console.log('❌ 错误:', error.message);
    }

    console.log();
  }

  console.log('所有签名格式测试完成');
}

testMessageFormats().catch(console.error);
