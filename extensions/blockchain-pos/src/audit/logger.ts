import type { WalletStore } from '../wallet/store.js';

export class AuditLogger {
  private readonly store: WalletStore;

  constructor(store: WalletStore) {
    this.store = store;
  }

  async record(params: {
    actorId: string;
    action: string;
    target?: string | null;
    result: 'success' | 'denied' | 'error';
    metadata?: Record<string, unknown> | null;
  }): Promise<void> {
    await this.store.insertAuditLog(params);
  }
}
