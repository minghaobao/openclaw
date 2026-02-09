import { execFile } from 'node:child_process';
import { access } from 'node:fs/promises';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import Dockerode from 'dockerode';
import type { BlockchainConfig } from '../config-schema.js';
import type { PluginLogger } from '../shared/logger.js';
import type { PosNetworkStatus, PosNodeRole, PosNodeStatus } from './types.js';

const execFileAsync = promisify(execFile);

const DEFAULT_CONTAINERS: Array<{ name: string; role: PosNodeRole }> = [
  { name: 'openclaw-pos-seed-0', role: 'seed' },
  { name: 'openclaw-pos-validator-0', role: 'validator' },
  { name: 'openclaw-pos-validator-1', role: 'validator' },
  { name: 'openclaw-pos-sentry-0', role: 'sentry' },
  { name: 'openclaw-pos-sentry-1', role: 'sentry' }
];

export class PosNetworkManager {
  private readonly docker: Dockerode;
  private readonly logger: PluginLogger;
  private readonly composeFilePath: string;
  private readonly chainId: string;

  constructor(params: { composeFilePath: string; chainId: string; logger: PluginLogger }) {
    this.composeFilePath = params.composeFilePath;
    this.chainId = params.chainId;
    this.logger = params.logger;
    this.docker = new Dockerode();
  }

  static fromConfig(config: BlockchainConfig | undefined, logger: PluginLogger): PosNetworkManager {
    const composeFilePath = resolveComposeFilePath(config?.pos?.composeFile);
    const chainId = config?.pos?.chainId ?? 'openclaw-pos-1';
    return new PosNetworkManager({ composeFilePath, chainId, logger });
  }

  async initNetwork(): Promise<void> {
    await this.ensureComposeFile();
    await execFileAsync('docker', ['compose', '-f', this.composeFilePath, 'config']);
    await execFileAsync('docker', ['compose', '-f', this.composeFilePath, 'build']);
  }

  async startNetwork(): Promise<void> {
    await this.ensureComposeFile();
    await execFileAsync('docker', ['compose', '-f', this.composeFilePath, 'up', '-d']);
  }

  async stopNetwork(): Promise<void> {
    await this.ensureComposeFile();
    await execFileAsync('docker', ['compose', '-f', this.composeFilePath, 'down']);
  }

  async getNetworkStatus(): Promise<PosNetworkStatus> {
    const nodes: PosNodeStatus[] = [];
    for (const containerInfo of DEFAULT_CONTAINERS) {
      nodes.push(await this.inspect(containerInfo.name, containerInfo.role));
    }
    return {
      chainId: this.chainId,
      nodes
    };
  }

  private async inspect(name: string, role: PosNodeRole): Promise<PosNodeStatus> {
    try {
      const container = this.docker.getContainer(name);
      const info = await container.inspect();
      return {
        name,
        role,
        running: info.State?.Running ?? false,
        status: info.State?.Status
      };
    } catch (error) {
      this.logger.warn(`POS容器未找到: ${name}`);
      return { name, role, running: false };
    }
  }

  private async ensureComposeFile(): Promise<void> {
    try {
      await access(this.composeFilePath);
    } catch (error) {
      throw new Error(`找不到POS compose配置: ${this.composeFilePath}`);
    }
  }
}

function resolveComposeFilePath(composeFile?: string): string {
  const baseDir = resolvePosDir();
  if (!composeFile) {
    return join(baseDir, 'docker-compose.pos.yml');
  }
  if (isAbsolute(composeFile)) {
    return composeFile;
  }
  return join(baseDir, composeFile);
}

function resolvePosDir(): string {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  return join(currentDir, '../../pos');
}
