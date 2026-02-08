#!/usr/bin/env node
/**
 * 完整的 API 端点测试 - 使用已验证的认证方式
 * 测试所有 DOU 相关的 API 功能
 */

import { Wallet, JsonRpcProvider, formatEther } from 'ethers';
import { readFileSync } from 'fs';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  walletFile: '.test-wallet.json',
  chainId: 801,
  expireTime: 1999999999,
  rpcUrl: 'https://rpc-testnet.ruleos.com',
};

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

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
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

async function testTokenList() {
  logSection('1. 测试 Token 列表 API');

  try {
    const response = await fetch(`${CONFIG.apiBaseUrl}/launch-api/v2/tokeninfo/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chainId: CONFIG.chainId,
        page: 1,
        pageSize: 10,
      }),
    });

    const data = await response.json();
    logSuccess(`获取 Token 列表: ${data.data.list.length} 个 tokens`);
    console.log(`总数: ${data.data.total}, 当前页: ${data.data.page}`);

    if (data.data.list.length > 0) {
      const token = data.data.list[0];
      console.log(`示例 Token: ${token.tokenName || token.name} (${token.tokenSymbol || token.symbol})`);
    }

    return true;
  } catch (err: any) {
    logError(`Token 列表: ${(err as Error).message}`);
    return false;
  }
}

async function testTokenDetail() {
  logSection('2. 测试 Token 详情 API');

  try {
    // 先获取第一个 token 的 ID
    const listRes = await fetch(`${CONFIG.apiBaseUrl}/launch-api/v2/tokeninfo/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chainId: CONFIG.chainId,
        page: 1,
        pageSize: 1,
      }),
    });

    const listData = await listRes.json();
    if (!listData.data.list[0]) {
      logError('没有可用的 token 获取详情');
      return false;
    }

    const tokenId = listData.data.list[0].tokenId || 1;

    const detailRes = await fetch(`${CONFIG.apiBaseUrl}/launch-api/v1/tokeninfo/tokendetail`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'chainId': '801',
        'tokenId': String(tokenId),
      },
    });

    const detailData = await detailRes.json();
    logSuccess(`获取 Token 详情: ${detailData.data.tokenName}`);
    console.log(`  符号: ${detailData.data.tokenSymbol}`);
    console.log(`  小数位: ${detailData.data.decimals}`);
    console.log(`  价格: $${detailData.data.price}`);
    console.log(`  市值: $${detailData.data.marketCap}`);

    return true;
  } catch (err: any) {
    logError(`Token 详情: ${(err as Error).message}`);
    return false;
  }
}

async function testTokenVolume() {
  logSection('3. 测试 Token 交易量 API');

  try {
    const volumeRes = await fetch(`${CONFIG.apiBaseUrl}/launch-api/v1/tokeninfo/tokendetail/volume`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'chainId': '801',
        'tokenId': '1',
      },
    });

    const volumeData = await volumeRes.json();

    if (volumeData.status) {
      logSuccess(`获取 24h 交易量: $${volumeData.data.volume24h}`);
      console.log(`  最高价: $${volumeData.data.high24h}`);
      console.log(`  最低价: $${volumeData.data.low24h}`);
    } else {
      logError(`交易量: ${volumeData.msg}`);
    }

    return volumeData.status;
  } catch (err: any) {
    logError(`交易量: ${(err as Error).message}`);
    return false;
  }
}

async function testKlineHistory() {
  logSection('4. 测试 K 线历史数据 API');

  try {
    const now = Math.floor(Date.now() / 1000);
    const oneHourAgo = now - 3600;

    const klineRes = await fetch(`${CONFIG.apiBaseUrl}/launch-api/v1/kline/history`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chainId: CONFIG.chainId,
        tokenId: 1,
        startTime: oneHourAgo,
        endTime: now,
        period: '1m', // 1分钟
      }),
    });

    const klineData = await klineRes.json();

    if (klineData.status && klineData.data && Array.isArray(klineData.data)) {
      logSuccess(`获取 K 线数据: ${klineData.data.length} 条`);
      if (klineData.data.length > 0) {
        const latest = klineData.data[klineData.data.length - 1];
        console.log(`  最新开盘: $${latest.open}`);
        console.log(`  最新收盘: $${latest.close}`);
        console.log(`  最高: $${latest.high}`);
        console.log(`  最低: $${latest.low}`);
      }
    } else {
      logError(`K 线数据: ${klineData.msg}`);
    }

    return klineData.status;
  } catch (err: any) {
    logError(`K 线数据: ${(err as Error).message}`);
    return false;
  }
}

async function testOrganizationList(wallet: Wallet, headers: any) {
  logSection('5. 测试组织列表 API');

  try {
    const orgRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/list`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        chainId: CONFIG.chainId,
        page: 1,
        pageSize: 5,
      }),
    });

    const orgData = await orgRes.json();

    if (orgData.status && orgData.data) {
      logSuccess(`获取组织列表: ${orgData.data.list.length} 个`);
      console.log(`  总数: ${orgData.data.total}`);

      if (orgData.data.list.length > 0) {
        const org = orgData.data.list[0];
        console.log(`\n  示例组织:`);
        console.log(`    名称: ${org.name || org.tokenName}`);
        console.log(`    代码: ${org.code}`);
        console.log(`    成员: ${org.members}`);
        console.log(`    状态: ${org.status}`);
      }
    } else {
      logError(`组织列表: ${orgData.msg}`);
    }

    return orgData.status;
  } catch (err: any) {
    logError(`组织列表: ${(err as Error).message}`);
    return false;
  }
}

async function testOrganizationDetail(headers: any) {
  logSection('6. 测试组织详情 API');

  try {
    // 先获取一个组织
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
      logError('没有组织可获取详情');
      return false;
    }

    const orgId = listData.data.list[0].id;

    const detailRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/detail`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        id: orgId,
        chainId: CONFIG.chainId,
      }),
    });

    const detailData = await detailRes.json();

    if (detailData.status && detailData.data) {
      logSuccess(`获取组织详情: ${detailData.data.name || detailData.data.tokenName}`);
      console.log(`  描述: ${detailData.data.description || '暂无'}`);
      console.log(`  成员: ${detailData.data.members || 0}`);
      console.log(`  在线成员: ${detailData.data.onlineMembers || 0}`);
    } else {
      logError(`组织详情: ${detailData.msg}`);
    }

    return detailData.status;
  } catch (err: any) {
    logError(`组织详情: ${(err as Error).message}`);
    return false;
  }
}

async function testOrganizationTokenList(headers: any) {
  logSection('7. 测试组织 Token 列表 API');

  try {
    // 先获取一个组织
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
      logError('没有组织可获取 token 列表');
      return false;
    }

    const orgId = listData.data.list[0].id;

    const tokenRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/token/list`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        organizationId: orgId,
        chainId: CONFIG.chainId,
      }),
    });

    const tokenData = await tokenRes.json();

    if (tokenData.status && tokenData.data) {
      logSuccess(`获取组织 Token 列表: ${tokenData.data.list.length} 个`);
      tokenData.data.list.forEach((token: any, i: number) => {
        console.log(`  ${i + 1}. ${token.tokenName} (${token.tokenSymbol})`);
      });
    } else {
      console.log(`  组织没有 Token 或信息: ${tokenData.msg}`);
    }

    return true;
  } catch (err: any) {
    logError(`组织 Token 列表: ${(err as Error).message}`);
    return false;
  }
}

async function testOrganizationConfig(headers: any) {
  logSection('8. 测试组织配置 API');

  try {
    const configRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/config`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        chainId: CONFIG.chainId,
      }),
    });

    const configData = await configRes.json();

    if (configData.status && configData.data) {
      logSuccess(`获取组织配置`);
      console.log(`  总供应量: ${configData.data.totalSupply}`);
      console.log(`  绑定曲线率: ${configData.data.bondingCurveRate}%`);
      console.log(`  列表费用: ${configData.data.listFee}`);
      console.log(`  初始交换代币数: ${configData.data.initialSwapOutTokenCount}`);
    } else {
      logError(`组织配置: ${configData.msg}`);
    }

    return configData.status;
  } catch (err: any) {
    logError(`组织配置: ${(err as Error).message}`);
    return false;
  }
}

async function testQuests(headers: any) {
  logSection('9. 测试任务查询 API');

  try {
    // 先获取一个组织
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
      console.log('  没有组织可查询任务');
      return false;
    }

    const orgId = listData.data.list[0].id;

    const questRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/quests`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        organizationId: orgId,
        chainId: CONFIG.chainId,
      }),
    });

    const questData = await questRes.json();

    if (questData.status && questData.data) {
      logSuccess(`获取任务列表: ${Array.isArray(questData.data) ? questData.data.length : 0} 个`);
    } else {
      console.log(`  任务列表: ${questData.msg}`);
    }

    return true;
  } catch (err: any) {
    logError(`任务查询: ${(err as Error).message}`);
    return false;
  }
}

async function testProposals(headers: any) {
  logSection('10. 测试提案查询 API');

  try {
    // 先获取一个组织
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
      console.log('  没有组织可查询提案');
      return false;
    }

    const orgId = listData.data.list[0].id;

    const proposalRes = await fetch(`${CONFIG.apiBaseUrl}/api/v1/organization/proposals`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        organizationId: orgId,
        chainId: CONFIG.chainId,
      }),
    });

    const proposalData = await proposalRes.json();

    if (proposalData.status && proposalData.data) {
      logSuccess(`获取提案列表: ${Array.isArray(proposalData.data) ? proposalData.data.length : 0} 个`);
    } else {
      console.log(`  提案列表: ${proposalData.msg}`);
    }

    return true;
  } catch (err: any) {
    logError(`提案查询: ${(err as Error).message}`);
    return false;
  }
}

async function main() {
  try {
    logSection('RuleOS DOU 完整 API 端点测试');

    const walletData = JSON.parse(readFileSync(CONFIG.walletFile, 'utf-8'));
    const wallet = new Wallet(walletData.privateKey);
    const provider = new JsonRpcProvider(CONFIG.rpcUrl);

    console.log(`钱包: ${wallet.address}`);
    const balance = await provider.getBalance(wallet.address);
    console.log(`余额: ${formatEther(balance)} ETH`);

    const headers = await buildAuthHeaders(wallet);
    console.log(`已构建认证 headers`);

    const results: { [key: string]: boolean } = {};

    // 无需认证的 API
    console.log('\n--- 无需认证的 API ---');
    results['Token 列表'] = await testTokenList();
    results['Token 详情'] = await testTokenDetail();
    results['Token 交易量'] = await testTokenVolume();
    results['K 线数据'] = await testKlineHistory();

    // 需要认证的 API
    console.log('\n--- 需要认证的 API ---');
    results['组织列表'] = await testOrganizationList(wallet, headers);
    results['组织详情'] = await testOrganizationDetail(headers);
    results['组织 Token 列表'] = await testOrganizationTokenList(headers);
    results['组织配置'] = await testOrganizationConfig(headers);
    results['任务查询'] = await testQuests(headers);
    results['提案查询'] = await testProposals(headers);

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
    console.log('✓ 所有可用 API 端点测试完成');
    console.log('='.repeat(70));
  } catch (error) {
    console.error('测试失败:', error);
    process.exit(1);
  }
}

main().catch(console.error);
