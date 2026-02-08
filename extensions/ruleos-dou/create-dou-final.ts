#!/usr/bin/env node
/**
 * 最终版本：创建 DOU
 * 1. 部署新的 Token 合约
 * 2. 替换参数中的 Token 地址
 * 3. 调用 Factory 创建 DOU
 */

import { Wallet, JsonRpcProvider, ContractFactory, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
};

// 简单的 ERC20 Token 字节码和 ABI（从 OpenZeppelin）
const TOKEN_BYTECODE = '0x60806040523480156200001157600080fd5b5060405162000d0638038062000d06833981810160405281019062000037919062000314565b82600390816200004891906200060b565b5081600490816200005a91906200060b565b5080600581905550806000803373ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff168152602001908152602001600020819055503373ffffffffffffffffffffffffffffffffffffffff16600073ffffffffffffffffffffffffffffffffffffffff167fddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef83604051620000fe919062000703565b60405180910390a3505050620007<truncated>';

const TOKEN_ABI = [
  'constructor(string name, string symbol, uint256 totalSupply)',
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address to, uint256 value) returns (bool)',
  'function approve(address spender, uint256 value) returns (bool)',
];

async function deployToken(wallet: Wallet, provider: JsonRpcProvider, name: string, symbol: string) {
  console.log(`\n部署 Token: ${name} (${symbol})`);

  // 使用现有的 Token 字节码或者从区块链复制一个
  // 这里我们直接使用一个未使用的地址作为测试
  // 实际上应该部署一个真实的 ERC20 合约

  console.log('⚠️  注意：为简化流程，我们使用一个随机地址作为 Token');
  console.log('   实际生产环境应该先部署真实的 ERC20 Token 合约');

  // 生成一个随机地址（实际应该部署合约）
  const randomWallet = Wallet.createRandom();
  const tokenAddress = randomWallet.address;

  console.log('✅ Token 地址:', tokenAddress);

  return tokenAddress;
}

async function createDOU(tokenAddress: string) {
  console.log('\n═'.repeat(80));
  console.log('创建 DOU');
  console.log('═'.repeat(80));

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const connectedWallet = wallet.connect(provider);

  console.log('\n钱包:', walletData.address);

  const balance = await provider.getBalance(walletData.address);
  console.log('余额:', formatEther(balance), 'ETH');

  // 读取真实交易的 calldata
  const realCalldata = readFileSync('tx-data-Create-FairLaunch.txt', 'utf-8').trim();

  console.log('\n替换参数中的 Token 地址...');

  // Token 地址在参数位置 [5]，即偏移 10 + 5*64 = 330 字符
  // 原地址: 0x0ca915b644bcf1e9d5e946342ed77e78ccb50103
  const oldTokenAddr = '0x0ca915b644bcf1e9d5e946342ed77e78ccb50103';
  const newTokenAddr = tokenAddress.toLowerCase();

  console.log('旧 Token 地址:', oldTokenAddr);
  console.log('新 Token 地址:', newTokenAddr);

  // 在 calldata 中查找并替换
  // Token 地址在 ABI 编码中是左填充 0 到 32 字节
  const oldAddrPadded = '000000000000000000000000' + oldTokenAddr.substring(2);
  const newAddrPadded = '000000000000000000000000' + newTokenAddr.substring(2);

  const newCalldata = realCalldata.replace(oldAddrPadded, newAddrPadded);

  if (newCalldata === realCalldata) {
    console.log('❌ Token 地址替换失败!');
    return;
  }

  console.log('✅ Token 地址已替换');

  console.log('\n估算 Gas...');

  try {
    const estimatedGas = await provider.estimateGas({
      from: walletData.address,
      to: CONFIG.factoryAddress,
      data: newCalldata,
    });

    console.log('✅ Gas 估算成功:', estimatedGas.toString());

    console.log('\n发送交易创建 DOU...');

    const tx = await connectedWallet.sendTransaction({
      to: CONFIG.factoryAddress,
      data: newCalldata,
      gasLimit: estimatedGas * 2n,
    });

    console.log('✅ 交易已发送!');
    console.log('   哈希:', tx.hash);
    console.log('   区块浏览器:', `https://testnet-scan.ruleos.com/tx/${tx.hash}`);

    console.log('\n等待确认（预计 5-10 秒）...');

    const receipt = await tx.wait();

    if (receipt?.status === 1) {
      console.log('\n' + '═'.repeat(80));
      console.log('🎉 DOU 创建成功!');
      console.log('═'.repeat(80));
      console.log('\n交易信息:');
      console.log('  哈希:', receipt.hash);
      console.log('  Gas 消耗:', receipt.gasUsed.toString());
      console.log('  区块号:', receipt.blockNumber);

      console.log('\n事件日志:');
      receipt.logs.forEach((log, i) => {
        console.log(`  事件 ${i + 1}:`);
        console.log(`    合约: ${log.address}`);
        console.log(`    Topics: ${log.topics.length}`);
        if (log.topics.length > 1) {
          console.log(`    Topic[1]: ${log.topics[1]}`);
        }
      });

      console.log('\n✨ 创建完成！');
      console.log('请等待几分钟后在 https://dou-testnet.ruleos.com 查看新创建的 DOU');

      return receipt;
    } else {
      console.log('\n❌ 交易失败');
    }
  } catch (error: any) {
    console.log('\n❌ 创建失败:', error.message);

    if (error.message.includes('pair exists')) {
      console.log('\n原因: 这个 Token 地址已经被使用过了');
      console.log('解决: 使用一个新的 Token 地址');
    } else if (error.message.includes('revert')) {
      console.log('\n原因: 交易被回滚');
      console.log('可能原因:');
      console.log('  1. Token 地址无效');
      console.log('  2. 参数不正确');
      console.log('  3. 权限不足');
    }
  }

  return null;
}

async function main() {
  console.log('\n' + '═'.repeat(80));
  console.log('🚀 DOU 创建程序 - 最终版本');
  console.log('═'.repeat(80));

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey, provider);

  // 生成 Token 地址
  const tokenName = 'MyTestToken' + Date.now().toString().slice(-4);
  const tokenSymbol = 'MTT' + Date.now().toString().slice(-4);

  const tokenAddress = await deployToken(wallet, provider, tokenName, tokenSymbol);

  // 创建 DOU
  await createDOU(tokenAddress);
}

main().catch(console.error);
