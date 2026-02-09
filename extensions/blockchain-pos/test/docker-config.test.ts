import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DOCKER_DIR = join(__dirname, '../docker');

describe('Docker配置文件验证', () => {
  it('应该存在所有必需的Docker配置文件', () => {
    const requiredFiles = [
      'Dockerfile.geth',
      'docker-compose.yml',
      'genesis-pos.json',
      'init-geth.sh',
      'start-geth.sh',
      'init-db.sql',
      '.env.example',
      'README.md'
    ];

    for (const file of requiredFiles) {
      const filePath = join(DOCKER_DIR, file);
      expect(existsSync(filePath), `文件应存在: ${file}`).toBe(true);
    }
  });

  it('创世块配置应该有效', () => {
    const genesisPath = join(DOCKER_DIR, 'genesis-pos.json');
    const genesisContent = readFileSync(genesisPath, 'utf-8');
    const genesis = JSON.parse(genesisContent);

    // 验证基本结构
    expect(genesis).toHaveProperty('config');
    expect(genesis).toHaveProperty('alloc');
    expect(genesis).toHaveProperty('difficulty');
    expect(genesis).toHaveProperty('gasLimit');

    // 验证链ID
    expect(genesis.config.chainId).toBe(18789);

    // 验证Clique配置
    expect(genesis.config.clique).toBeDefined();
    expect(genesis.config.clique.period).toBe(5);
    expect(genesis.config.clique.epoch).toBe(30000);

    // 验证预分配账户
    expect(Object.keys(genesis.alloc).length).toBeGreaterThan(0);
  });

  it('Docker Compose配置应该有效', () => {
    const composePath = join(DOCKER_DIR, 'docker-compose.yml');
    const composeContent = readFileSync(composePath, 'utf-8');

    // 基本验证
    expect(composeContent).toContain('version:');
    expect(composeContent).toContain('services:');
    expect(composeContent).toContain('blockchain-node:');
    expect(composeContent).toContain('blockchain-db:');
    expect(composeContent).toContain('volumes:');
    expect(composeContent).toContain('networks:');

    // 验证端口配置(使用环境变量格式)
    expect(composeContent).toMatch(/:8545/);  // RPC
    expect(composeContent).toMatch(/:8546/);  // WebSocket

    // 验证健康检查
    expect(composeContent).toContain('healthcheck:');
    expect(composeContent).toContain('eth_blockNumber');
  });

  it('数据库初始化脚本应包含必需的表', () => {
    const sqlPath = join(DOCKER_DIR, 'init-db.sql');
    const sqlContent = readFileSync(sqlPath, 'utf-8');

    // 验证表创建语句
    expect(sqlContent).toContain('CREATE TABLE IF NOT EXISTS staking_records');
    expect(sqlContent).toContain('CREATE TABLE IF NOT EXISTS reward_claims');
    expect(sqlContent).toContain('CREATE TABLE IF NOT EXISTS node_status');
    expect(sqlContent).toContain('CREATE TABLE IF NOT EXISTS wallet_accounts');
    expect(sqlContent).toContain('CREATE TABLE IF NOT EXISTS wallet_permissions');
    expect(sqlContent).toContain('CREATE TABLE IF NOT EXISTS wallet_audit_logs');
    expect(sqlContent).not.toContain('wallet_tx_requests');

    // 验证索引
    expect(sqlContent).toContain('CREATE INDEX');

    // 验证视图
    expect(sqlContent).toContain('CREATE OR REPLACE VIEW active_stakes_summary');
    expect(sqlContent).toContain('CREATE OR REPLACE VIEW rewards_summary');

    // 验证触发器
    expect(sqlContent).toContain('CREATE TRIGGER');
    expect(sqlContent).toContain('update_updated_at_column');
  });

  it('Geth初始化脚本应该有shebang', () => {
    const initScriptPath = join(DOCKER_DIR, 'init-geth.sh');
    const initScriptContent = readFileSync(initScriptPath, 'utf-8');

    expect(initScriptContent.startsWith('#!/bin/bash')).toBe(true);
    expect(initScriptContent).toContain('geth init');
    expect(initScriptContent).toContain('genesis.json');
  });

  it('Geth启动脚本应该配置正确的参数', () => {
    const startScriptPath = join(DOCKER_DIR, 'start-geth.sh');
    const startScriptContent = readFileSync(startScriptPath, 'utf-8');

    expect(startScriptContent.startsWith('#!/bin/bash')).toBe(true);

    // 验证关键参数
    expect(startScriptContent).toContain('--http');
    expect(startScriptContent).toContain('--http.addr');
    expect(startScriptContent).toContain('--ws');
    expect(startScriptContent).toContain('--mine');
    expect(startScriptContent).toContain('--networkid 18789');
  });

  it('.env.example应该包含所有必需的环境变量', () => {
    const envPath = join(DOCKER_DIR, '.env.example');
    const envContent = readFileSync(envPath, 'utf-8');

    const requiredVars = [
      'BLOCKCHAIN_RPC_PORT',
      'BLOCKCHAIN_WS_PORT',
      'BLOCKCHAIN_P2P_PORT',
      'POSTGRES_DB',
      'POSTGRES_USER',
      'POSTGRES_PASSWORD'
    ];

    for (const varName of requiredVars) {
      expect(envContent).toContain(varName);
    }
  });

  it('Dockerfile应该使用正确的基础镜像', () => {
    const dockerfilePath = join(DOCKER_DIR, 'Dockerfile.geth');
    const dockerfileContent = readFileSync(dockerfilePath, 'utf-8');

    expect(dockerfileContent).toContain('FROM ethereum/client-go:');
    expect(dockerfileContent).toMatch(/EXPOSE.*8545/);
    expect(dockerfileContent).toMatch(/EXPOSE.*8546/);
    expect(dockerfileContent).toMatch(/EXPOSE.*30303/);
    expect(dockerfileContent).toContain('HEALTHCHECK');
  });

  it('创世块应该预分配测试账户余额', () => {
    const genesisPath = join(DOCKER_DIR, 'genesis-pos.json');
    const genesis = JSON.parse(readFileSync(genesisPath, 'utf-8'));

    // 至少应该有一个预分配账户
    const allocAddresses = Object.keys(genesis.alloc);
    expect(allocAddresses.length).toBeGreaterThan(0);

    // 检查第一个账户有余额
    const firstAddress = allocAddresses[0];
    expect(genesis.alloc[firstAddress]).toHaveProperty('balance');
    expect(BigInt(genesis.alloc[firstAddress].balance)).toBeGreaterThan(0n);
  });
});
