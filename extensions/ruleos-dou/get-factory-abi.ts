#!/usr/bin/env node
/**
 * 从区块浏览器获取 Factory 合约的 ABI
 */

const FACTORY_ADDRESS = '0xd7b2c10E3fde298E0D6c9Fa70F7614128C29C8B6';
const EXPLORER_API = 'https://testnet-scan.ruleos.com/api';

async function getContractABI() {
  console.log('尝试从区块浏览器获取 ABI...');
  console.log('Factory 地址:', FACTORY_ADDRESS);

  // 尝试 Etherscan 兼容的 API
  const url = `${EXPLORER_API}?module=contract&action=getabi&address=${FACTORY_ADDRESS}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    console.log('\n响应:', JSON.stringify(data, null, 2));

    if (data.status === '1' && data.result) {
      console.log('\n✅ 成功获取 ABI!');
      const abi = JSON.parse(data.result);
      console.log('\nABI 方法列表:');
      abi.forEach((item: any) => {
        if (item.type === 'function') {
          console.log(`  - ${item.name}(${item.inputs?.map((i: any) => i.type).join(',')})`);
        }
      });
      return abi;
    }
  } catch (error: any) {
    console.log('❌ API 调用失败:', error.message);
  }

  console.log('\n尝试其他方法...');
  console.log('建议手动访问:', `https://testnet-scan.ruleos.com/address/${FACTORY_ADDRESS}`);

  return null;
}

getContractABI();
