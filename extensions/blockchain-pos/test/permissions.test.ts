import { describe, it, expect } from 'vitest';
import { WalletService } from '../src/wallet/service.js';
import type { PluginLogger } from '../src/shared/logger.js';

const logger: PluginLogger = {
  info: () => {},
  warn: () => {},
  error: () => {},
  debug: () => {}
};

const store = {
  getActorRole: async () => 'viewer',
  insertAuditLog: async () => {},
  upsertActorRole: async () => ({ actorId: 'x', role: 'viewer', permissions: [] })
} as any;

describe('WalletService permissions', () => {
  it('viewer 具备只读权限', async () => {
    const service = new WalletService({ config: {}, logger, store });
    const permissions = await service.resolveActorPermissions('viewer');
    expect(permissions).toContain('wallet.read');
    expect(permissions).not.toContain('wallet.write');
  });

  it('viewer 无法写入', async () => {
    const service = new WalletService({ config: {}, logger, store });
    await expect(service.ensurePermission('viewer', 'wallet.write')).rejects.toThrow();
  });
});
