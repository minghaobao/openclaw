import { describe, it, expect } from 'vitest';
import { IntentRouter } from '../src/intent/router.js';

const router = new IntentRouter({
  wallet: {
    listAccounts: async () => [],
    getDefaultAccount: async () => null
  } as any,
  explorer: {
    getBlock: async () => ({ number: 1 }),
    getTransaction: async () => ({ hash: '0x' }),
    getTransactionReceipt: async () => ({}),
    getAddressSummary: async () => ({})
  } as any,
  rpc: {
    getBlockchainInfo: async () => ({ blockNumber: 1, chainId: 1 })
  } as any
});

describe('IntentRouter.detect', () => {
  it('识别状态查询', () => {
    const result = router.detect('查询节点状态');
    expect(result.intent).toBe('chain.status');
  });

  it('识别交易查询', () => {
    const result = router.detect('查询交易 0x' + 'a'.repeat(64));
    expect(result.intent).toBe('explorer.tx');
  });

  it('识别区块查询', () => {
    const result = router.detect('区块 123');
    expect(result.intent).toBe('explorer.block');
  });

  it('识别地址查询', () => {
    const result = router.detect('地址 0x' + 'b'.repeat(40));
    expect(result.intent).toBe('explorer.address');
  });

  it('识别钱包列表', () => {
    const result = router.detect('钱包列表');
    expect(result.intent).toBe('wallet.list');
  });
});
