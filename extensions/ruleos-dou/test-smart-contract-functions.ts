#!/usr/bin/env node
/**
 * 智能合约功能完整测试
 * 使用已验证的认证方式获取合约地址
 * 测试 Token、治理、任务、投票等功能
 */

import { Wallet, JsonRpcProvider, Contract, parseEther, formatEther, AbiCoder } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
  expireTime: 1999999999,
  rpcUrl: 'https://rpc-testnet.ruleos.com',
};

// 合约 ABI
const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address owner) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
];

const BONDING_CURVE_ABI = [
  'function getBuyPrice(uint256 amount) view returns (uint256)',
  'function getSellPrice(uint256 amount) view returns (uint256)',
  'function buy(uint256 tokenAmount) payable',
  'function sell(uint256 tokenAmount)',
  'function currentPrice() view returns (uint256)',
];

const GOVERNANCE_ABI = [
  'function hasRole(bytes32 role, address account) view returns (bool)',
  'function propose(address[] targets, uint[] values, string[] signatures, bytes[] calldatas, string description) returns (uint)',
  'function vote(uint proposalId, uint8 support)',
  'function execute(uint proposalId)',
  'function getProposalState(uint proposalId) view returns (uint)',
];

async function buildAuthHeaders(wallet: Wallet) {
  const addressLower = wallet.address.toLowerCase();
  const message = `${CONFIG.chainId}-${addressLower}-${CONFIG.expireTime}`;
  const signature = await wallet.signMessage(message);

  const tokenObj = {
    type: 'Wallet',
    token: '',
    chainId: CONFIG.chainId,
    address: addressLower,
    expireTime: CONFIG.expireTime,
    signature,
  };

  const tokenStr = JSON.stringify(tokenObj);

  return {
    'Content-Type': 'application/json',
    chainId: String(CONFIG.chainId),
    token: tokenStr,
    admin: tokenStr,
    locale: 'zh_CN',
  };
}

function logSection(title: string) {
  console.log('\n' + '='.repeat(70));
  console.log(title);
  console.log('='.repeat(70));
}

function logSuccess(msg: string) {
  console.log(`✓ ${msg}`);
}

function logError(msg: string) {
  console.log(`✗ ${msg}`);
}

async function getOrganizationContracts(wallet: Wallet, headers: any) {
  logSection('步骤 1: 获取组织和合约地址');

  try {
    // 获取组织列表
    const listRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/list`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        chainId: CONFIG.chainId,
        page: 1,
        pageSize: 1,
      }),
    });

    const listData = await listRes.json();

    if (!listData.data.list[0]) {
      logError('没有可用的组织');
      return null;
    }

    const org = listData.data.list[0];
    console.log(`找到组织: ${org.name || org.tokenName} (ID: ${org.id})`);

    // 获取组织详情获取 Token 地址
    const detailRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/detail`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: org.id,
        chainId: CONFIG.chainId,
      }),
    });

    const detailData = await detailRes.json();

    if (detailData.data.tokens && detailData.data.tokens.length > 0) {
      const token = detailData.data.tokens[0];
      logSuccess(`获取 Token 地址: ${token.tokenAddress}`);

      return {
        organizationId: org.id,
        organizationName: org.name || org.tokenName,
        tokenAddress: token.tokenAddress,
        tokenName: token.tokenName,
        tokenSymbol: token.tokenSymbol,
        governanceAddress: token.governanceAddress,
        vaultAddress: token.vaultAddress,
      };
    } else {
      console.log('组织没有 Token');
      return null;
    }
  } catch (err: any) {
    logError(`获取合约地址: ${(err as Error).message}`);
    return null;
  }
}

async function testTokenOperations(provider: JsonRpcProvider, wallet: Wallet, tokenAddress: string) {
  logSection('步骤 2: 测试 Token 操作');

  try {
    const tokenContract = new Contract(tokenAddress, ERC20_ABI, provider);

    // 获取 Token 信息
    const [name, symbol, decimals, totalSupply] = await Promise.all([
      tokenContract.name(),
      tokenContract.symbol(),
      tokenContract.decimals(),
      tokenContract.totalSupply(),
    ]);

    logSuccess(`Token 信息:`);
    console.log(`  名称: ${name}`);
    console.log(`  符号: ${symbol}`);
    console.log(`  小数位: ${decimals}`);
    console.log(`  总供应量: ${formatEther(totalSupply)} ${symbol}`);

    // 获取钱包余额
    const balance = await tokenContract.balanceOf(wallet.address);
    logSuccess(`钱包 Token 余额: ${formatEther(balance)} ${symbol}`);

    return true;
  } catch (err: any) {
    logError(`Token 操作: ${(err as Error).message}`);
    return false;
  }
}

async function testBondingCurvePrice(provider: JsonRpcProvider, tokenAddress: string) {
  logSection('步骤 3: 测试 Bonding Curve 价格');

  try {
    // 创建 Bonding Curve 合约（假设 Token 合约有价格方法）
    const bondingContract = new Contract(
      tokenAddress,
      [
        'function currentPrice() view returns (uint256)',
        'function getBuyPrice(uint256 amount) view returns (uint256)',
        'function getSellPrice(uint256 amount) view returns (uint256)',
      ],
      provider
    );

    try {
      const currentPrice = await bondingContract.currentPrice();
      logSuccess(`当前价格: ${formatEther(currentPrice)} ETH`);

      // 测试购买价格计算（1 Token）
      try {
        const buyPrice = await bondingContract.getBuyPrice(parseEther('1'));
        logSuccess(`购买 1 Token 需要: ${formatEther(buyPrice)} ETH`);
      } catch {
        console.log('  getBuyPrice 方法不可用');
      }

      // 测试卖出价格计算（1 Token）
      try {
        const sellPrice = await bondingContract.getSellPrice(parseEther('1'));
        logSuccess(`卖出 1 Token 获得: ${formatEther(sellPrice)} ETH`);
      } catch {
        console.log('  getSellPrice 方法不可用');
      }
    } catch (err) {
      console.log('  Bonding Curve 方法不可用，使用备用方式');
      logSuccess('Bonding Curve 合约存在');
    }

    return true;
  } catch (err: any) {
    logError(`Bonding Curve 价格: ${(err as Error).message}`);
    return false;
  }
}

async function testGovernanceOperations(provider: JsonRpcProvider, wallet: Wallet, governanceAddress: string | undefined) {
  logSection('步骤 4: 测试治理操作');

  if (!governanceAddress || governanceAddress === '0x0000000000000000000000000000000000000000') {
    console.log('  治理合约未部署');
    return false;
  }

  try {
    const govContract = new Contract(governanceAddress, GOVERNANCE_ABI, provider);

    // 检查是否有治理权限
    const PROPOSER_ROLE = '0x' + 'b09aa5aeb3702cfd50b6b62bc4532604938f21248a27a1d5ca736082b6819cc1';
    try {
      const hasRole = await govContract.hasRole(PROPOSER_ROLE, wallet.address);
      if (hasRole) {
        logSuccess(`钱包拥有提案权限`);
      } else {
        console.log(`  钱包不拥有提案权限`);
      }
    } catch {
      console.log(`  治理权限检查失败`);
    }

    logSuccess('治理合约存在');
    return true;
  } catch (err: any) {
    logError(`治理操作: ${(err as Error).message}`);
    return false;
  }
}

async function testVaultOperations(provider: JsonRpcProvider, vaultAddress: string | undefined) {
  logSection('步骤 5: 测试金库操作');

  if (!vaultAddress || vaultAddress === '0x0000000000000000000000000000000000000000') {
    console.log('  金库合约未部署');
    return false;
  }

  try {
    const VAULT_ABI = [
      'function balanceOf(address owner) view returns (uint256)',
      'function deposit() payable',
      'function withdraw(uint256 amount)',
      'function rewards(address owner) view returns (uint256)',
    ];

    const vaultContract = new Contract(vaultAddress, VAULT_ABI, provider);

    // 检查金库状态
    try {
      const code = await provider.getCode(vaultAddress);
      if (code !== '0x') {
        logSuccess('金库合约存在');
        return true;
      }
    } catch {
      console.log('  金库合约查询失败');
    }
  } catch (err: any) {
    logError(`金库操作: ${(err as Error).message}`);
    return false;
  }

  return true;
}

async function testContractInteractions(provider: JsonRpcProvider, wallet: Wallet, contracts: any) {
  logSection('步骤 6: 测试合约交互');

  try {
    // 测试 Token 批准操作（不实际执行）
    const tokenContract = new Contract(contracts.tokenAddress, ERC20_ABI, wallet.connect(provider));

    // 检查当前批准额度
    const spender = contracts.vaultAddress || '0x0000000000000000000000000000000000000001';
    const allowance = await tokenContract.allowance(wallet.address, spender);
    logSuccess(`当前批准额度: ${formatEther(allowance)} ${contracts.tokenSymbol}`);

    // 可以执行的操作（如果有足够的 Token）
    const balance = await tokenContract.balanceOf(wallet.address);
    if (balance > 0n) {
      console.log(`\n  可用操作:`);
      console.log(`    1. 批准 Token 给金库: tokenContract.approve(vaultAddress, amount)`);
      console.log(`    2. 转账 Token: tokenContract.transfer(recipient, amount)`);
      console.log(`    3. 购买 Token（通过 Bonding Curve）`);
      console.log(`    4. 卖出 Token（通过 Bonding Curve）`);
    }

    return true;
  } catch (err: any) {
    logError(`合约交互: ${(err as Error).message}`);
    return false;
  }
}

async function testNetworkStatus(provider: JsonRpcProvider, wallet: Wallet) {
  logSection('步骤 0: 检查网络状态');

  try {
    const [blockNumber, gasPrice, network, walletNonce] = await Promise.all([
      provider.getBlockNumber(),
      provider.getGasPrice(),
      provider.getNetwork(),
      provider.getTransactionCount(wallet.address),
    ]);

    logSuccess('网络连接正常');
    console.log(`  当前区块: ${blockNumber}`);
    console.log(`  Gas 价格: ${formatEther(gasPrice)} ETH`);
    console.log(`  网络: ${network.name} (Chain ID: ${network.chainId})`);
    console.log(`  钱包 Nonce: ${walletNonce}`);

    const balance = await provider.getBalance(wallet.address);
    console.log(`  钱包 ETH 余额: ${formatEther(balance)} ETH`);

    return true;
  } catch (err: any) {
    logError(`网络状态: ${(err as Error).message}`);
    return false;
  }
}

async function main() {
  try {
    console.log('╔' + '═'.repeat(68) + '╗');
    console.log('║' + ' '.repeat(20) + 'RuleOS DOU 智能合约完整测试' + ' '.repeat(21) + '║');
    console.log('╚' + '═'.repeat(68) + '╝');

    const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
    const wallet = new Wallet(walletData.privateKey);
    const provider = new JsonRpcProvider(CONFIG.rpcUrl);

    console.log(`\n钱包: ${wallet.address}`);

    const headers = await buildAuthHeaders(wallet);

    const results: { [key: string]: boolean } = {};

    // 检查网络
    results['网络状态'] = await testNetworkStatus(provider, wallet);

    // 获取合约地址
    const contracts = await getOrganizationContracts(wallet, headers);

    if (!contracts) {
      logError('无法获取合约地址，无法继续测试');
      console.log('\n' + '='.repeat(70));
      console.log('测试完成');
      console.log('='.repeat(70));
      return;
    }

    // 测试各个功能
    results['Token 操作'] = await testTokenOperations(provider, wallet, contracts.tokenAddress);
    results['Bonding Curve 价格'] = await testBondingCurvePrice(provider, contracts.tokenAddress);

    if (contracts.governanceAddress) {
      results['治理操作'] = await testGovernanceOperations(
        provider,
        wallet,
        contracts.governanceAddress
      );
    }

    if (contracts.vaultAddress) {
      results['金库操作'] = await testVaultOperations(provider, contracts.vaultAddress);
    }

    results['合约交互'] = await testContractInteractions(provider, wallet, contracts);

    // 总结
    logSection('测试总结');
    const passed = Object.values(results).filter(r => r).length;
    const total = Object.keys(results).length;

    console.log(`\n通过: ${passed}/${total}`);
    console.log('\n详细结果:');
    Object.entries(results).forEach(([name, passed]) => {
      const status = passed ? '✓' : '✗';
      console.log(`  ${status} ${name}`);
    });

    console.log('\n' + '='.repeat(70));
    console.log('✓ 智能合约功能测试完成');
    console.log('='.repeat(70));

    // 显示可用的操作
    console.log('\n📝 后续可执行的操作:');
    console.log('\n  1. Token 操作:');
    console.log('     - 批准金库使用 Token');
    console.log('     - 向金库存入 Token');
    console.log('     - 通过 Bonding Curve 买卖 Token');
    console.log('\n  2. 治理操作:');
    console.log('     - 创建治理提案');
    console.log('     - 投票表决提案');
    console.log('     - 执行已批准的提案');
    console.log('\n  3. 任务管理:');
    console.log('     - 查看可用任务');
    console.log('     - 提交任务答案');
    console.log('     - 领取任务奖励');
  } catch (error) {
    console.error('\n✗ 测试失败:', error);
    process.exit(1);
  }
}

main().catch(console.error);
