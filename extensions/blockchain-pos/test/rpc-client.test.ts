import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BlockchainRpcClient } from '../src/rpc/client.js';
import type { PluginLogger } from '../src/shared/logger.js';

const getBlockNumber = vi.fn();
const getNetwork = vi.fn();
const getGasPrice = vi.fn();
const send = vi.fn();

vi.mock('ethers', () => {
  return {
    JsonRpcProvider: class MockProvider {
      getBlockNumber = getBlockNumber;
      getNetwork = getNetwork;
      getGasPrice = getGasPrice;
      send = send;
    },
    Wallet: class MockWallet {},
    formatUnits: (value: bigint, _unit: string) => `${value}`
  };
});

const logger: PluginLogger = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn()
};

describe('BlockchainRpcClient', () => {
  beforeEach(() => {
    getBlockNumber.mockReset();
    getNetwork.mockReset();
    getGasPrice.mockReset();
    send.mockReset();
  });

  it('返回区块链基础信息', async () => {
    getBlockNumber.mockResolvedValue(42);
    getNetwork.mockResolvedValue({ chainId: 18789n });
    getGasPrice.mockResolvedValue(1000000000n);
    send.mockResolvedValue('0x2');

    const client = new BlockchainRpcClient({ rpcUrl: 'http://localhost:18545' }, logger);
    const info = await client.getBlockchainInfo();

    expect(info.blockNumber).toBe(42);
    expect(info.chainId).toBe(18789);
    expect(info.gasPrice).toBe('1000000000');
    expect(info.peerCount).toBe(2);
  });
});
