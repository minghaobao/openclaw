import type { BlockchainConfig } from '../config-schema.js';
import type { PluginLogger } from '../shared/logger.js';
import { BlockchainDockerManager } from '../docker/manager.js';
import { BlockchainRpcClient } from '../rpc/client.js';
import { BlockchainDatabase } from '../storage/database.js';
import { StakingService } from '../staking/service.js';
import { WalletStore } from '../wallet/store.js';
import { WalletService } from '../wallet/service.js';
import { ExplorerService } from '../explorer/service.js';
import { IntentRouter } from '../intent/router.js';
import { AuditLogger } from '../audit/logger.js';
import { PosNetworkManager } from '../pos/manager.js';

export function createBlockchainServices(config: BlockchainConfig | undefined, logger: PluginLogger) {
  const docker = BlockchainDockerManager.fromConfig(config, logger);
  const rpc = new BlockchainRpcClient(config, logger);
  const db = new BlockchainDatabase(config, logger);
  const staking = new StakingService({ config, logger, rpc, db });
  const walletStore = new WalletStore(config, logger);
  const wallet = new WalletService({ config, logger, store: walletStore });
  const explorer = new ExplorerService({ rpc, logger });
  const intent = new IntentRouter({ wallet, explorer, rpc });
  const audit = new AuditLogger(walletStore);
  const pos = PosNetworkManager.fromConfig(config, logger);

  return { docker, rpc, db, staking, wallet, explorer, intent, audit, pos };
}
