# POS Network (Ethermint)

## 环境变量
- `POS_CHAIN_ID`
- `POS_NODE_NAME`
- `POS_NODE_ROLE` (seed/validator/sentry)
- `POS_SEEDS`
- `POS_PERSISTENT_PEERS`
- `POS_DENOM` (默认 aopenclaw)
- `POS_KEYRING_BACKEND` (默认 test)

## 脚本
- `scripts/init-pos.sh`: 初始化节点与配置
- `scripts/start-pos.sh`: 启动节点
- `scripts/generate-genesis.sh`: 生成创世与 gentx
- `scripts/create-validator-tx.sh`: 生成验证者交易
- `scripts/add-seeds.sh`: 设置 seeds
- `scripts/add-persistent-peers.sh`: 设置 persistent_peers
- `scripts/set-seed-mode.sh`: 设为 seed 模式

## 监控
- `monitor/check-status.sh`
- `monitor/check-sync.sh`
