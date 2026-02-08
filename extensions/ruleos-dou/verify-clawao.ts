import { Wallet } from 'ethers';

const CONFIG = {
  apiBaseUrl: 'https://dou-testnet.ruleos.com',
  chainId: 801,
  sourcePrivateKey: '0x1c9234d019d01e15b08a0b775c1cba74aa7e39ff8d50f91f4ac908d79f190955',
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

async function main() {
  const wallet = new Wallet(CONFIG.sourcePrivateKey);
  const headers = await buildAuthHeaders(wallet);

  const listUrl = `${CONFIG.apiBaseUrl}/api/v1/organization/list?chainId=${CONFIG.chainId}&page=1&pageSize=20`;
  
  console.log('查询 DOU 列表...\n');
  
  const listRes = await fetch(listUrl, {
    method: 'GET',
    headers,
  });

  const listData = await listRes.json() as any;

  if (listData.status && listData.data?.list) {
    const clawaoProject = listData.data.list.find((item: any) =>
      item.tokenSymbol === 'CLAW' || item.name === 'ClawAO'
    );

    if (clawaoProject) {
      console.log('╔════════════════════════════════════════════════════════════╗');
      console.log('║                   🎉 ClawAO DOU 创建成功！                 ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');

      console.log('📋 项目详情:');
      console.log(`   名称: ${clawaoProject.name || clawaoProject.tokenName}`);
      console.log(`   符号: ${clawaoProject.tokenSymbol}`);
      console.log(`   代码: ${clawaoProject.code}`);
      console.log(`   ID: ${clawaoProject.id}`);
      console.log(`   Token 地址: ${clawaoProject.tokenLaunchInfo?.token || 'N/A'}`);
      console.log(`   状态: ${clawaoProject.tokenLaunchInfo?.status || 'pending'}`);
      console.log(`   创建者: ${clawaoProject.creator}\n`);

      console.log('🔗 查看完整项目:');
      console.log(`   https://dou-testnet.ruleos.com/explore/${clawaoProject.code}\n`);
    } else {
      console.log('⚠️  还未在列表中找到 ClawAO');
      console.log('前 5 个项目:\n');
      listData.data.list.slice(0, 5).forEach((item: any, idx: number) => {
        console.log(`${idx + 1}. ${item.name || item.tokenName} (${item.tokenSymbol})`);
      });
    }
  }
}

main().catch(console.error);
