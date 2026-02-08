#!/usr/bin/env node
/**
 * 调试 Token API 原始数据
 */

async function main() {
  const apiUrl = 'https://dou-testnet.ruleos.com';

  console.log('查询 Token 列表...\n');

  const requestBody = {
    chainid: 0,
    mode: 'BondingCurve',
    userAddress: '0x0000000000000000000000000000000000000000',
    order: 'desc',
    orderColumn: 'deployTime',
    onlyFairLaunch: false,
    lockedBeginLiq: false,
    complet: 0,
    tokens: [],
    page: 1,
    size: 5,
    favorite: false,
    hotToken: true,
    position: false,
  };

  const response = await fetch(`${apiUrl}/launch-api/v2/tokeninfo/tokens`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  const data = await response.json();

  console.log('原始响应数据:');
  console.log(JSON.stringify(data, null, 2));

  if (data.data?.list) {
    console.log('\n\n第一个 Token 的所有字段:');
    const firstToken = data.data.list[0];
    console.log(JSON.stringify(firstToken, null, 2));

    console.log('\n\n所有可用字段名:');
    console.log(Object.keys(firstToken));
  }
}

main().catch(console.error);
