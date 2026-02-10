import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const POS_DIR = join(__dirname, '../pos');

const scripts = [
  'scripts/init-pos.sh',
  'scripts/start-pos.sh',
  'scripts/generate-genesis.sh',
  'scripts/create-validator-tx.sh',
  'scripts/add-seeds.sh',
  'scripts/add-persistent-peers.sh',
  'scripts/set-seed-mode.sh',
  'monitor/check-status.sh',
  'monitor/check-sync.sh'
];

describe('POS脚本存在性', () => {
  for (const script of scripts) {
    it(`应存在: ${script}`, () => {
      expect(existsSync(join(POS_DIR, script))).toBe(true);
    });
  }
});
