-- OpenClaw区块链POS扩展 - 数据库初始化脚本
-- 创建时间: 2026-02-07

-- UUID支持
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- 质押记录表
-- ============================================
CREATE TABLE IF NOT EXISTS staking_records (
    id SERIAL PRIMARY KEY,
    wallet_address VARCHAR(42) NOT NULL,
    amount NUMERIC(78, 0) NOT NULL CHECK (amount >= 0),
    tx_hash VARCHAR(66) NOT NULL UNIQUE,
    block_number BIGINT,
    staked_at TIMESTAMP DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'unstaked', 'pending', 'failed')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_staking_wallet_address ON staking_records(wallet_address);
CREATE INDEX IF NOT EXISTS idx_staking_status ON staking_records(status);
CREATE INDEX IF NOT EXISTS idx_staking_created_at ON staking_records(created_at DESC);

-- 注释
COMMENT ON TABLE staking_records IS '质押记录表';
COMMENT ON COLUMN staking_records.wallet_address IS '钱包地址';
COMMENT ON COLUMN staking_records.amount IS '质押金额(wei)';
COMMENT ON COLUMN staking_records.tx_hash IS '交易哈希';
COMMENT ON COLUMN staking_records.block_number IS '区块高度';
COMMENT ON COLUMN staking_records.status IS '状态: active=生效中, unstaked=已取回, pending=待确认, failed=失败';

-- ============================================
-- 奖励领取记录表
-- ============================================
CREATE TABLE IF NOT EXISTS reward_claims (
    id SERIAL PRIMARY KEY,
    wallet_address VARCHAR(42) NOT NULL,
    reward_amount NUMERIC(78, 0) NOT NULL CHECK (reward_amount >= 0),
    tx_hash VARCHAR(66) NOT NULL UNIQUE,
    block_number BIGINT,
    claimed_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_reward_wallet_address ON reward_claims(wallet_address);
CREATE INDEX IF NOT EXISTS idx_reward_claimed_at ON reward_claims(claimed_at DESC);

-- 注释
COMMENT ON TABLE reward_claims IS '奖励领取记录表';
COMMENT ON COLUMN reward_claims.wallet_address IS '钱包地址';
COMMENT ON COLUMN reward_claims.reward_amount IS '奖励金额(wei)';
COMMENT ON COLUMN reward_claims.tx_hash IS '交易哈希';
COMMENT ON COLUMN reward_claims.block_number IS '区块高度';

-- ============================================
-- 节点状态表
-- ============================================
CREATE TABLE IF NOT EXISTS node_status (
    id SERIAL PRIMARY KEY,
    block_number BIGINT NOT NULL,
    block_hash VARCHAR(66),
    gas_price NUMERIC(78, 0),
    peer_count INTEGER,
    is_syncing BOOLEAN DEFAULT FALSE,
    sync_progress NUMERIC(5, 2),
    recorded_at TIMESTAMP DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_node_recorded_at ON node_status(recorded_at DESC);

-- 注释
COMMENT ON TABLE node_status IS '节点状态快照表';
COMMENT ON COLUMN node_status.block_number IS '当前区块高度';
COMMENT ON COLUMN node_status.gas_price IS '当前Gas价格(wei)';
COMMENT ON COLUMN node_status.peer_count IS '连接的节点数量';
COMMENT ON COLUMN node_status.sync_progress IS '同步进度(百分比)';

-- ============================================
-- 更新时间触发器
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_staking_records_updated_at
    BEFORE UPDATE ON staking_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 视图: 活跃质押统计
-- ============================================
CREATE OR REPLACE VIEW active_stakes_summary AS
SELECT
    wallet_address,
    COUNT(*) as stake_count,
    SUM(amount) as total_staked,
    MIN(staked_at) as first_stake_at,
    MAX(staked_at) as latest_stake_at
FROM staking_records
WHERE status = 'active'
GROUP BY wallet_address;

COMMENT ON VIEW active_stakes_summary IS '活跃质押汇总视图';

-- ============================================
-- 视图: 奖励统计
-- ============================================
CREATE OR REPLACE VIEW rewards_summary AS
SELECT
    wallet_address,
    COUNT(*) as claim_count,
    SUM(reward_amount) as total_rewards,
    MIN(claimed_at) as first_claim_at,
    MAX(claimed_at) as latest_claim_at
FROM reward_claims
GROUP BY wallet_address;

COMMENT ON VIEW rewards_summary IS '奖励领取汇总视图';

-- ============================================
-- 钱包账户表
-- ============================================
CREATE TABLE IF NOT EXISTS wallet_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(64) NOT NULL,
    address VARCHAR(42) NOT NULL UNIQUE,
    encrypted_private_key TEXT NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_accounts_address ON wallet_accounts(address);
CREATE INDEX IF NOT EXISTS idx_wallet_accounts_created_at ON wallet_accounts(created_at DESC);

COMMENT ON TABLE wallet_accounts IS '钱包账户表';

-- ============================================
-- 钱包权限表
-- ============================================
CREATE TABLE IF NOT EXISTS wallet_permissions (
    actor_id VARCHAR(128) PRIMARY KEY,
    role VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE wallet_permissions IS '钱包访问权限表';

-- ============================================
-- 审计日志表
-- ============================================
CREATE TABLE IF NOT EXISTS wallet_audit_logs (
    id SERIAL PRIMARY KEY,
    actor_id VARCHAR(128) NOT NULL,
    action VARCHAR(64) NOT NULL,
    target VARCHAR(128),
    result VARCHAR(20) NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wallet_audit_actor ON wallet_audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_wallet_audit_created_at ON wallet_audit_logs(created_at DESC);

COMMENT ON TABLE wallet_audit_logs IS '钱包审计日志';

-- 复用更新时间触发器
CREATE TRIGGER update_wallet_accounts_updated_at
    BEFORE UPDATE ON wallet_accounts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wallet_permissions_updated_at
    BEFORE UPDATE ON wallet_permissions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 初始化完成
-- ============================================
INSERT INTO node_status (block_number, block_hash, gas_price, peer_count, recorded_at)
VALUES (0, '0x0000000000000000000000000000000000000000000000000000000000000000', 0, 0, NOW())
ON CONFLICT DO NOTHING;

-- 输出初始化信息
DO $$
BEGIN
    RAISE NOTICE '✅ 数据库初始化完成';
    RAISE NOTICE '   - 表: staking_records (质押记录)';
    RAISE NOTICE '   - 表: reward_claims (奖励记录)';
    RAISE NOTICE '   - 表: node_status (节点状态)';
    RAISE NOTICE '   - 视图: active_stakes_summary';
    RAISE NOTICE '   - 视图: rewards_summary';
END $$;
