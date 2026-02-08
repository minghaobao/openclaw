#!/usr/bin/env node
/**
 * 解码真实交易并复制参数创建新 DOU
 */

import { Wallet, JsonRpcProvider, Interface, AbiCoder, keccak256, toUtf8Bytes, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  rpcUrl: 'https://rpc-testnet.ruleos.com',
  chainId: 801,
  walletFile: '.test-wallet.json',
  factoryAddress: '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6',
  realTxHash: '0x03a4149a58e21ec143d81e625899b21f5721764024a0ae73130ec487cf5982ed',
};

async function decodeRealTx() {
  console.log('解码真实交易:', CONFIG.realTxHash);

  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const tx = await provider.getTransaction(CONFIG.realTxHash);

  if (!tx || !tx.data) {
    console.log('❌ 无法获取交易');
    return null;
  }

  console.log('\n交易信息:');
  console.log('  From:', tx.from);
  console.log('  To:', tx.to);
  console.log('  Value:', tx.value.toString());
  console.log('  Data length:', tx.data.length);

  // 提取方法签名
  const methodSig = tx.data.substring(0, 10);
  console.log('  方法签名:', methodSig);

  // 提取参数数据
  const paramsData = '0x' + tx.data.substring(10);
  console.log('  参数数据长度:', paramsData.length);

  return {
    methodSig,
    paramsData,
    fullData: tx.data,
  };
}

async function createWithSameParams() {
  console.log('\n═'.repeat(80));
  console.log('使用相同参数结构创建 DOU');
  console.log('═'.repeat(80));

  const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
  const wallet = new Wallet(walletData.privateKey);
  const provider = new JsonRpcProvider(CONFIG.rpcUrl);
  const connectedWallet = wallet.connect(provider);

  console.log('\n钱包:', walletData.address);

  const balance = await provider.getBalance(walletData.address);
  console.log('余额:', formatEther(balance), 'ETH');

  // 读取真实交易数据
  const txDataFile = 'tx-data-Create-FairLaunch.txt';
  const realCalldata = readFileSync(txDataFile, 'utf-8').trim();

  console.log('\n原始 calldata 长度:', realCalldata.length);

  // 方法签名
  const methodSig = realCalldata.substring(0, 10);
  console.log('方法签名:', methodSig);

  // 尝试手动解析参数
  const paramsHex = realCalldata.substring(10);

  console.log('\n尝试解析参数结构...');

  // ABI 编码的参数通常是 32 字节对齐的
  // 让我们提取关键位置的数据
  let offset = 0;

  const extractParam = (hex: string, start: number) => {
    const param = hex.substring(start * 64, (start + 1) * 64);
    return '0x' + param;
  };

  console.log('\n参数位置分析:');
  for (let i = 0; i < 10; i++) {
    const param = extractParam(paramsHex, i);
    console.log(`  [${i}]:`, param);

    // 检查是否是地址
    if (param.length === 66 && param.substring(0, 26) === '0x000000000000000000000000') {
      const addr = '0x' + param.substring(26);
      console.log(`       -> 可能是地址: ${addr}`);
    }
  }

  console.log('\n直接使用原始 calldata 发送交易...');

  try {
    const estimatedGas = await provider.estimateGas({
      from: walletData.address,
      to: CONFIG.factoryAddress,
      data: realCalldata,
    });

    console.log('✅ Gas 估算成功:', estimatedGas.toString());
    console.log('   这意味着交易可能会成功（但参数可能需要调整）');

    console.log('\n发送交易...');

    const tx = await connectedWallet.sendTransaction({
      to: CONFIG.factoryAddress,
      data: realCalldata,
      gasLimit: estimatedGas * 2n, // 2倍 gas 以防万一
    });

    console.log('✅ 交易已发送!');
    console.log('   哈希:', tx.hash);

    console.log('\n等待确认...');
    const receipt = await tx.wait();

    if (receipt?.status === 1) {
      console.log('✅ 交易成功!');
      console.log('   Gas 消耗:', receipt.gasUsed.toString());
      console.log('   区块:', receipt.blockNumber);

      // 分析事件
      console.log('\n事件日志:');
      receipt.logs.forEach((log, i) => {
        console.log(`  事件 ${i + 1}:`);
        console.log(`    地址: ${log.address}`);
        console.log(`    Topics: ${log.topics.length}`);
      });

      return receipt;
    } else {
      console.log('❌ 交易失败');
    }
  } catch (error: any) {
    console.log('❌ 失败:', error.message);

    if (error.message.includes('insufficient funds')) {
      console.log('\n原因: 余额不足');
    } else if (error.message.includes('revert')) {
      console.log('\n原因: 交易被回滚');
      console.log('可能的问题:');
      console.log('  1. Token 地址已被使用');
      console.log('  2. 参数不正确');
      console.log('  3. 需要特殊权限');
    }
  }

  return null;
}

async function main() {
  await decodeRealTx();
  await createWithSameParams();
}

main().catch(console.error);
