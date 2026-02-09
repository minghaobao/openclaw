import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const POS_DIR = join(__dirname, '../pos');

describe('POS Docker Compose配置', () => {
  it('应包含五个节点服务', () => {
    const content = readFileSync(join(POS_DIR, 'docker-compose.pos.yml'), 'utf-8');
    expect(content).toContain('seed-0:');
    expect(content).toContain('validator-0:');
    expect(content).toContain('validator-1:');
    expect(content).toContain('sentry-0:');
    expect(content).toContain('sentry-1:');
  });

  it('应包含必要的端口映射', () => {
    const content = readFileSync(join(POS_DIR, 'docker-compose.pos.yml'), 'utf-8');
    expect(content).toContain('26656');
    expect(content).toContain('26657');
    expect(content).toContain('1317');
    expect(content).toContain('9090');
  });
});
