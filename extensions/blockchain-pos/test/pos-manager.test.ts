import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PosNetworkManager } from '../src/pos/manager.js';
import type { PluginLogger } from '../src/shared/logger.js';

const inspectMock = vi.fn();

vi.mock('dockerode', () => {
  return {
    default: class MockDocker {
      getContainer(_name: string) {
        return {
          inspect: inspectMock
        };
      }
    }
  };
});

const logger: PluginLogger = {
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  debug: vi.fn()
};

describe('PosNetworkManager', () => {
  beforeEach(() => {
    inspectMock.mockReset();
  });

  it('容器不存在时返回未运行状态', async () => {
    inspectMock.mockRejectedValue(new Error('not found'));
    const manager = PosNetworkManager.fromConfig({ pos: { chainId: 'chain-x' } }, logger);
    const status = await manager.getNetworkStatus();

    expect(status.chainId).toBe('chain-x');
    expect(status.nodes.length).toBe(5);
    expect(status.nodes[0].running).toBe(false);
  });
});
