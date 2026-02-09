import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BlockchainDockerManager } from '../src/docker/manager.js';
import type { PluginLogger } from '../src/shared/logger.js';

const inspectMock = vi.fn();

vi.mock('dockerode', () => {
  return {
    default: class MockDocker {
      getContainer(_name: string) {
        return {
          inspect: inspectMock,
          stop: vi.fn(),
          logs: vi.fn()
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

function createManager() {
  return BlockchainDockerManager.fromConfig(undefined, logger);
}

describe('BlockchainDockerManager', () => {
  beforeEach(() => {
    inspectMock.mockReset();
  });

  it('容器不存在时返回unknown状态', async () => {
    inspectMock.mockRejectedValue(new Error('not found'));
    const manager = createManager();
    const status = await manager.getNodeStatus();

    expect(status.node.running).toBe(false);
    expect(status.node.health).toBe('unknown');
  });

  it('解析容器健康状态', async () => {
    inspectMock.mockResolvedValue({
      Id: 'id',
      State: {
        Running: true,
        Status: 'running',
        Health: { Status: 'healthy' },
        StartedAt: '2026-02-08T00:00:00Z'
      }
    });

    const manager = createManager();
    const status = await manager.getNodeStatus();

    expect(status.node.running).toBe(true);
    expect(status.node.health).toBe('healthy');
    expect(status.node.startedAt).toBe('2026-02-08T00:00:00Z');
  });
});
