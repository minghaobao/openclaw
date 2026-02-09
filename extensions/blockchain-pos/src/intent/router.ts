import type { ExplorerService } from '../explorer/service.js';
import type { BlockchainRpcClient } from '../rpc/client.js';
import type { WalletService } from '../wallet/service.js';

export type IntentResult = {
  intent: string;
  confidence: number;
  entities: Record<string, string | number>;
};

export class IntentRouter {
  private readonly wallet: WalletService;
  private readonly explorer: ExplorerService;
  private readonly rpc: BlockchainRpcClient;

  constructor(params: { wallet: WalletService; explorer: ExplorerService; rpc: BlockchainRpcClient }) {
    this.wallet = params.wallet;
    this.explorer = params.explorer;
    this.rpc = params.rpc;
  }

  detect(text: string): IntentResult {
    const normalized = text.trim().toLowerCase();
    const txHash = normalized.match(/0x[a-f0-9]{64}/)?.[0];
    const address = normalized.match(/0x[a-f0-9]{40}/)?.[0];
    const block = normalized.match(/\bblock\s*(\d+)\b|区块\s*(\d+)/)?.[1] ?? normalized.match(/\b(\d{1,10})\b/)?.[1];

    if (normalized.includes('状态') || normalized.includes('status') || normalized.includes('节点')) {
      return { intent: 'chain.status', confidence: 0.7, entities: {} };
    }

    if (normalized.includes('交易') || normalized.includes('tx')) {
      if (txHash) {
        return { intent: 'explorer.tx', confidence: 0.9, entities: { hash: txHash } };
      }
    }

    if (normalized.includes('地址') || normalized.includes('address')) {
      if (address) {
        return { intent: 'explorer.address', confidence: 0.85, entities: { address } };
      }
    }

    if (normalized.includes('区块') || normalized.includes('block')) {
      if (block) {
        return { intent: 'explorer.block', confidence: 0.8, entities: { block: Number(block) } };
      }
    }

    if (normalized.includes('钱包') || normalized.includes('wallet')) {
      if (normalized.includes('列表') || normalized.includes('list')) {
        return { intent: 'wallet.list', confidence: 0.7, entities: {} };
      }
      if (normalized.includes('默认')) {
        return { intent: 'wallet.default', confidence: 0.6, entities: {} };
      }
    }

    return { intent: 'unknown', confidence: 0.2, entities: {} };
  }

  async handle(params: { actorId: string; text: string }) {
    const intent = this.detect(params.text);
    switch (intent.intent) {
      case 'chain.status': {
        await this.wallet.ensurePermission(params.actorId, 'chain.read');
        const info = await this.rpc.getBlockchainInfo();
        return { intent, result: info };
      }
      case 'explorer.block': {
        await this.wallet.ensurePermission(params.actorId, 'explorer.read');
        const blockNumber = Number(intent.entities.block);
        const block = await this.explorer.getBlock(blockNumber);
        return { intent, result: block };
      }
      case 'explorer.tx': {
        await this.wallet.ensurePermission(params.actorId, 'explorer.read');
        const hash = String(intent.entities.hash);
        const tx = await this.explorer.getTransaction(hash);
        const receipt = await this.explorer.getTransactionReceipt(hash);
        return { intent, result: { tx, receipt } };
      }
      case 'explorer.address': {
        await this.wallet.ensurePermission(params.actorId, 'explorer.read');
        const address = String(intent.entities.address);
        const summary = await this.explorer.getAddressSummary(address);
        return { intent, result: summary };
      }
      case 'wallet.list': {
        await this.wallet.ensurePermission(params.actorId, 'wallet.read');
        const accounts = await this.wallet.listAccounts(params.actorId);
        return { intent, result: accounts };
      }
      case 'wallet.default': {
        await this.wallet.ensurePermission(params.actorId, 'wallet.read');
        const account = await this.wallet.getDefaultAccount(params.actorId);
        return { intent, result: account };
      }
      default:
        return { intent, result: { message: '未识别意图' } };
    }
  }
}
