#!/usr/bin/env node
/**
 * 修复 Token 部署:替换接收地址为我们的钱包
 */

import { Wallet, JsonRpcProvider, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
};

async function deployFixedToken() {
  console.log('部署修复后的 Token');

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const wallet = new Wallet(walletData.privateKey, provider);

  console.log('\n钱包:', wallet.address);

  const balance = await provider.getBalance(wallet.address);
  console.log('余额:', formatEther(balance), 'ETH');

  // 读取原始部署字节码
  const originalBytecode = readFileSync('tx-data-Token-Deploy.txt', 'utf-8').trim();

  // 原始接收地址: 0xD70C8dBd49279dcF671be6F05bbBFA7352aBB7c0
  // 我们的钱包: 0x66616cD3511C4e80f896EB8162dFbB3a2e958A65

  // 尝试多种格式
  const oldAddressRaw = 'd70c8dbd49279dcf671be6f05bbfa7352abb7c0';
  const oldAddressPadded = '000000000000000000000000d70c8dbd49279dcf671be6f05bbfa7352abb7c0';
  const newAddressRaw = wallet.address.substring(2).toLowerCase();
  const newAddressPadded = '000000000000000000000000' + newAddressRaw;

  console.log('\n替换地址:');
  console.log('  旧地址(原始):', '0x' + oldAddressRaw);
  console.log('  新地址(原始):', '0x' + newAddressRaw);

  let fixedBytecode = originalBytecode.toLowerCase();
  let replaced = false;

  // 尝试替换填充格式
  if (fixedBytecode.includes(oldAddressPadded)) {
    console.log('✅ 找到填充格式地址');
    fixedBytecode = fixedBytecode.replace(oldAddressPadded, newAddressPadded);
    replaced = true;
  }
  // 尝试替换原始格式
  else if (fixedBytecode.includes(oldAddressRaw)) {
    console.log('✅ 找到原始格式地址');
    fixedBytecode = fixedBytecode.replace(new RegExp(oldAddressRaw, 'g'), newAddressRaw);
    replaced = true;
  }

  if (!replaced) {
    console.log('❌ 未找到地址,替换失败');
    console.log('尝试在字节码中搜索...');
    const searchStr = oldAddressRaw.substring(0, 20);
    const index = fixedBytecode.indexOf(searchStr);
    if (index !== -1) {
      console.log('找到部分匹配,位置:', index);
      console.log('上下文:', fixedBytecode.substring(index - 10, index + 60));
    }
    return;
  }

  console.log('✅ 地址已替换');

  console.log('\n部署修复后的 Token...');

  try {
    const tx = await wallet.sendTransaction({
      data: fixedBytecode,
      gasLimit: 3000000,
    });

    console.log('✅ 交易已发送:', tx.hash);
    console.log('   浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

    console.log('\n等待确认...');
    const receipt = await tx.wait();

    if (receipt?.status === 1 && receipt.contractAddress) {
      console.log('\n✅ Token 部署成功!');
      console.log('   合约地址:', receipt.contractAddress);
      console.log('   Gas 消耗:', receipt.gasUsed.toString());

      return receipt.contractAddress;
    }
  } catch (error: any) {
    console.log('❌ 部署失败:', error.message);
  }

  return null;
}

async function verifyBalance(tokenAddress: string) {
  console.log('\n验证 Token 余额...');

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);

  const { Contract } = await import('ethers');
  const token = new Contract(
    tokenAddress,
    ['function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)'],
    provider
  );

  const balance = await token.balanceOf(walletData.address);
  const decimals = await token.decimals();

  const { formatUnits } = await import('ethers');
  const humanBalance = formatUnits(balance, decimals);

  console.log('我的 Token 余额:', humanBalance);

  if (BigInt(balance) >= 600000000n * 10n ** BigInt(decimals)) {
    console.log('✅ 余额充足,可以创建 DOU!');
    return true;
  } else {
    console.log('❌ 余额仍然不足');
    return false;
  }
}

async function main() {
  const tokenAddress = await deployFixedToken();

  if (tokenAddress) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    await verifyBalance(tokenAddress);
  }
}

main().catch(console.error);
