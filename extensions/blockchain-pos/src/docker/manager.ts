import { execFile } from 'node:child_process';
import { access } from 'node:fs/promises';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import Dockerode from 'dockerode';
import type { BlockchainConfig } from '../config-schema.js';
import type { PluginLogger } from '../shared/logger.js';
import type { ContainerStatus, DockerManagerOptions, NodeContainerStatus } from './types.js';

const execFileAsync = promisify(execFile);

const DEFAULT_CONTAINER_NAMES = {
  node: 'openclaw-blockchain-node',
  database: 'openclaw-blockchain-db',
  pgadmin: 'openclaw-blockchain-pgadmin'
};

export class BlockchainDockerManager {
  private readonly docker: Dockerode;
  private readonly options: DockerManagerOptions;
  private readonly logger: PluginLogger;

  constructor(options: DockerManagerOptions, logger: PluginLogger) {
    this.options = options;
    this.logger = logger;
    this.docker = new Dockerode();
  }

  static fromConfig(config: BlockchainConfig | undefined, logger: PluginLogger): BlockchainDockerManager {
    const composeFilePath = resolveComposeFilePath(config?.docker?.composeFile);
    const containerNames = {
      node: DEFAULT_CONTAINER_NAMES.node,
      database: DEFAULT_CONTAINER_NAMES.database,
      pgadmin: DEFAULT_CONTAINER_NAMES.pgadmin
    };

    return new BlockchainDockerManager({ composeFilePath, containerNames }, logger);
  }

  async startNode(): Promise<void> {
    await this.ensureComposeFile();
    await this.ensureComposeUp(['blockchain-node', 'blockchain-db']);
  }

  async stopNode(): Promise<void> {
    await this.stopContainerIfRunning(this.options.containerNames.node);
    await this.stopContainerIfRunning(this.options.containerNames.database);
  }

  async restartNode(): Promise<void> {
    await this.stopNode();
    await this.startNode();
  }

  async getNodeStatus(): Promise<NodeContainerStatus> {
    const node = await this.inspectContainer(this.options.containerNames.node);
    const database = await this.inspectContainer(this.options.containerNames.database);
    const pgadminName = this.options.containerNames.pgadmin;

    return {
      node,
      database,
      pgadmin: pgadminName ? await this.inspectContainer(pgadminName) : undefined
    };
  }

  async getNodeLogs(tail = 200): Promise<string> {
    const container = this.docker.getContainer(this.options.containerNames.node);
    const logs = await container.logs({
      stdout: true,
      stderr: true,
      timestamps: false,
      tail
    });

    if (Buffer.isBuffer(logs)) {
      return logs.toString('utf-8');
    }

    return await new Promise<string>((resolve, reject) => {
      let output = '';
      logs.on('data', (chunk: Buffer) => {
        output += chunk.toString('utf-8');
      });
      logs.on('end', () => resolve(output));
      logs.on('error', reject);
    });
  }

  private async ensureComposeUp(services: string[]): Promise<void> {
    try {
      const args = ['compose', '-f', this.options.composeFilePath, 'up', '-d', ...services];
      await execFileAsync('docker', args, { env: process.env });
      this.logger.info('✅ Docker容器已启动');
    } catch (error) {
      this.logger.error(`❌ Docker启动失败: ${String(error)}`);
      throw error;
    }
  }

  private async ensureComposeFile(): Promise<void> {
    try {
      await access(this.options.composeFilePath);
    } catch (error) {
      throw new Error(`找不到docker-compose配置: ${this.options.composeFilePath}`);
    }
  }

  private async stopContainerIfRunning(containerName: string): Promise<void> {
    const summary = await this.inspectContainer(containerName);
    if (!summary.running) {
      return;
    }

    try {
      const container = this.docker.getContainer(containerName);
      await container.stop();
      this.logger.info(`🛑 已停止容器: ${containerName}`);
    } catch (error) {
      this.logger.error(`❌ 停止容器失败(${containerName}): ${String(error)}`);
      throw error;
    }
  }

  private async inspectContainer(containerName: string): Promise<ContainerStatus> {
    try {
      const container = this.docker.getContainer(containerName);
      const info = await container.inspect();

      return {
        name: containerName,
        id: info.Id,
        running: info.State?.Running ?? false,
        status: info.State?.Status,
        health: parseHealth(info.State?.Health?.Status),
        startedAt: info.State?.StartedAt
      };
    } catch (error) {
      return {
        name: containerName,
        running: false,
        health: 'unknown'
      };
    }
  }
}

function parseHealth(status?: string): ContainerStatus['health'] {
  switch (status) {
    case 'healthy':
      return 'healthy';
    case 'unhealthy':
      return 'unhealthy';
    case 'starting':
      return 'starting';
    default:
      return 'unknown';
  }
}

function resolveComposeFilePath(composeFile?: string): string {
  const dockerDir = resolveDockerDir();
  if (!composeFile) {
    return join(dockerDir, 'docker-compose.yml');
  }

  if (isAbsolute(composeFile)) {
    return composeFile;
  }

  return join(dockerDir, composeFile);
}

function resolveDockerDir(): string {
  const currentDir = dirname(fileURLToPath(import.meta.url));
  return join(currentDir, '../../docker');
}
