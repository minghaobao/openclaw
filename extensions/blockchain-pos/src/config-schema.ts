import { z } from 'zod';

/**
 * 区块链节点配置Schema
 */
export const BlockchainConfigSchema = z.object({
  enabled: z.boolean().default(true).describe('启用区块链节点'),

  rpcUrl: z.string().default('http://localhost:18545').describe('区块链RPC端点URL'),

  chainId: z.number().default(18789).describe('链ID'),

  wallet: z.object({
    privateKey: z.string().optional().describe('钱包私钥(建议使用环境变量)'),
    address: z.string().optional().describe('钱包地址')
  }).optional().describe('钱包配置'),

  wallets: z.object({
    masterKey: z.string().optional().describe('钱包主密钥(建议使用环境变量OPENCLAW_WALLET_MASTER_KEY)'),
    defaultActorRole: z.enum(['owner', 'admin', 'operator', 'viewer']).default('viewer').describe('默认访问角色')
  }).optional().describe('多账户钱包配置'),

  pos: z.object({
    chainId: z.string().default('openclaw-pos-1').describe('POS链ID'),
    networkId: z.string().default('openclaw-pos').describe('POS网络标识'),
    role: z.enum(['seed', 'validator', 'sentry']).default('validator').describe('节点角色'),
    composeFile: z.string().default('docker-compose.pos.yml').describe('POS Compose配置文件'),
    dataDir: z.string().default('/var/lib/ethermint').describe('节点数据目录'),
    seeds: z.string().optional().describe('种子节点列表'),
    persistentPeers: z.string().optional().describe('持久节点列表'),
    minValidators: z.number().default(2).describe('最少验证者数量'),
    ports: z.object({
      p2p: z.number().default(26656).describe('P2P端口'),
      rpc: z.number().default(26657).describe('RPC端口'),
      rest: z.number().default(1317).describe('REST端口'),
      grpc: z.number().default(9090).describe('GRPC端口')
    }).optional().describe('端口配置')
  }).optional().describe('POS网络配置'),

  staking: z.object({
    contractAddress: z.string().describe('质押合约地址'),
    minStakeAmount: z.string().default('1').describe('最小质押金额(ETH)')
  }).optional().describe('质押配置'),

  docker: z.object({
    image: z.string().default('openclaw-blockchain:latest').describe('Docker镜像名称'),
    composeFile: z.string().default('docker-compose.yml').describe('Compose配置文件'),
    dataVolume: z.string().default('blockchain-data').describe('数据卷名称')
  }).optional().describe('Docker配置'),

  database: z.object({
    host: z.string().default('localhost').describe('数据库主机'),
    port: z.number().default(5432).describe('数据库端口'),
    database: z.string().default('openclaw_blockchain').describe('数据库名称'),
    user: z.string().default('openclaw').describe('数据库用户'),
    password: z.string().optional().describe('数据库密码(建议使用环境变量)')
  }).optional().describe('数据库配置')
});

export type BlockchainConfig = z.infer<typeof BlockchainConfigSchema>;

/**
 * 默认配置
 */
export const DEFAULT_BLOCKCHAIN_CONFIG: BlockchainConfig = {
  enabled: true,
  rpcUrl: 'http://localhost:18545',
  chainId: 18789,
  docker: {
    image: 'openclaw-blockchain:latest',
    composeFile: 'docker-compose.yml',
    dataVolume: 'blockchain-data'
  },
  database: {
    host: 'localhost',
    port: 5432,
    database: 'openclaw_blockchain',
    user: 'openclaw'
  }
};
