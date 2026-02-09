import type { PluginRuntime } from 'openclaw/plugin-sdk';
import { createBlockchainServices } from '../services/index.js';

/**
 * 注册区块链Gateway HTTP路由
 */
export function registerBlockchainRoutes(runtime: PluginRuntime): void {
  const logger = runtime.logger;
  const services = createBlockchainServices(runtime.config.blockchain, logger);
  const defaultRole = runtime.config.blockchain?.wallets?.defaultActorRole ?? 'viewer';

  // ========== 节点状态端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/status',
    handler: async (_req, res) => {
      try {
        const dockerStatus = await services.docker.getNodeStatus();
        let blockchainInfo = null as null | {
          blockNumber: number;
          chainId: number;
          gasPrice?: string;
          peerCount?: number;
        };

        try {
          blockchainInfo = await services.rpc.getBlockchainInfo();
        } catch (error) {
          logger.warn(`RPC状态获取失败: ${String(error)}`);
        }

        res.json({
          docker: {
            running: dockerStatus.node.running,
            health: dockerStatus.node.health,
            status: dockerStatus.node.status,
            startedAt: dockerStatus.node.startedAt
          },
          blockchain: blockchainInfo ?? {
            blockNumber: 0,
            chainId: runtime.config.blockchain?.chainId || 18789
          },
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`查询节点状态失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 质押信息端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/stake',
    handler: async (_req, res) => {
      try {
        const info = await services.staking.getStakeInfo();
        res.json({
          walletAddress: info.walletAddress,
          stakedBalance: info.stakedBalance,
          pendingRewards: info.pendingRewards,
          unit: info.unit,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`查询质押信息失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 质押操作端点 ==========

  runtime.registerHttpRoute?.({
    method: 'POST',
    path: '/api/blockchain/stake',
    handler: async (req, res) => {
      try {
        const { amount } = req.body;

        if (!amount || Number.isNaN(Number(amount))) {
          res.status(400).json({
            error: 'Bad request',
            message: '无效的质押金额'
          });
          return;
        }

        const result = await services.staking.deposit(String(amount));
        if (!result.success) {
          res.status(500).json({
            error: 'Stake failed',
            message: result.error || '质押失败'
          });
          return;
        }

        res.json({
          amount: String(amount),
          txHash: result.txHash,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`质押操作失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 领取奖励端点 ==========

  runtime.registerHttpRoute?.({
    method: 'POST',
    path: '/api/blockchain/rewards/claim',
    handler: async (_req, res) => {
      try {
        const result = await services.staking.claimRewards();
        if (!result.success) {
          res.status(500).json({
            error: 'Claim failed',
            message: result.error || '领取失败'
          });
          return;
        }

        res.json({
          txHash: result.txHash,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`领取奖励失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 历史记录端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/history',
    handler: async (req, res) => {
      try {
        const limit = Number(req.query.limit) || 10;
        const records = await services.staking.listHistory(limit);
        res.json({
          records,
          limit,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        logger.error(`查询历史记录失败: ${error}`);
        res.status(500).json({
          error: 'Internal server error',
          message: String(error)
        });
      }
    }
  });

  // ========== 钱包端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/wallet/accounts',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        const accounts = await services.wallet.listAccounts(actorId);
        res.json({ accounts });
      } catch (error) {
        logger.error(`查询钱包账户失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  runtime.registerHttpRoute?.({
    method: 'POST',
    path: '/api/blockchain/wallet/import',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        const { name, privateKey } = req.body ?? {};
        if (!name || !privateKey) {
          res.status(400).json({ error: 'Bad request', message: '缺少name或privateKey' });
          return;
        }
        const account = await services.wallet.importAccount({ actorId, name, privateKey });
        res.json({ account });
      } catch (error) {
        logger.error(`导入钱包失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  runtime.registerHttpRoute?.({
    method: 'POST',
    path: '/api/blockchain/wallet/default',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        const { accountId } = req.body ?? {};
        if (!accountId) {
          res.status(400).json({ error: 'Bad request', message: '缺少accountId' });
          return;
        }
        await services.wallet.setDefaultAccount(actorId, accountId);
        res.json({ ok: true });
      } catch (error) {
        logger.error(`设置默认钱包失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/wallet/audit',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        const limit = Number(req.query.limit) || 20;
        const logs = await services.wallet.listAuditLogs(actorId, limit);
        res.json({ logs });
      } catch (error) {
        logger.error(`查询审计日志失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  // ========== 浏览器端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/explorer/block',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        await services.wallet.ensurePermission(actorId, 'explorer.read');
        const number = Number(req.query.number);
        if (!Number.isFinite(number)) {
          res.status(400).json({ error: 'Bad request', message: '无效的区块号' });
          return;
        }
        const block = await services.explorer.getBlock(number);
        res.json({ block });
      } catch (error) {
        logger.error(`查询区块失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/explorer/tx',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        await services.wallet.ensurePermission(actorId, 'explorer.read');
        const hash = String(req.query.hash || '');
        if (!hash) {
          res.status(400).json({ error: 'Bad request', message: '缺少hash' });
          return;
        }
        const tx = await services.explorer.getTransaction(hash);
        const receipt = await services.explorer.getTransactionReceipt(hash);
        res.json({ tx, receipt });
      } catch (error) {
        logger.error(`查询交易失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/explorer/address',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        await services.wallet.ensurePermission(actorId, 'explorer.read');
        const address = String(req.query.address || '');
        if (!address) {
          res.status(400).json({ error: 'Bad request', message: '缺少address' });
          return;
        }
        const summary = await services.explorer.getAddressSummary(address);
        res.json({ summary });
      } catch (error) {
        logger.error(`查询地址失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  // ========== 对话接口端点 ==========

  runtime.registerHttpRoute?.({
    method: 'POST',
    path: '/api/blockchain/assistant',
    handler: async (req, res) => {
      try {
        const actorId = String(req.body?.actorId || resolveActorId(req));
        await services.wallet.ensureActorRole(actorId, defaultRole);
        const text = String(req.body?.text || '');
        if (!text) {
          res.status(400).json({ error: 'Bad request', message: '缺少text' });
          return;
        }
        const result = await services.intent.handle({ actorId, text });
        res.json(result);
      } catch (error) {
        logger.error(`处理对话请求失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  // ========== POS网络端点 ==========

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/pos/status',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        await services.wallet.ensurePermission(actorId, 'chain.read');
        const status = await services.pos.getNetworkStatus();
        let chainInfo = null as null | {
          blockNumber: number;
          chainId: number;
          gasPrice?: string;
          peerCount?: number;
        };
        try {
          chainInfo = await services.rpc.getBlockchainInfo();
        } catch (error) {
          logger.warn(`POS链RPC不可用: ${String(error)}`);
        }
        res.json({ ...status, chainInfo });
      } catch (error) {
        logger.error(`查询POS状态失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/pos/topology',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        await services.wallet.ensurePermission(actorId, 'chain.read');
        const status = await services.pos.getNetworkStatus();
        res.json({ chainId: status.chainId, nodes: status.nodes });
      } catch (error) {
        logger.error(`查询POS拓扑失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/api/blockchain/pos/validators',
    handler: async (req, res) => {
      try {
        const actorId = resolveActorId(req);
        await services.wallet.ensureActorRole(actorId, defaultRole);
        await services.wallet.ensurePermission(actorId, 'chain.read');
        const status = await services.pos.getNetworkStatus();
        res.json({ validators: status.nodes.filter((node) => node.role === 'validator') });
      } catch (error) {
        logger.error(`查询POS验证者失败: ${error}`);
        res.status(500).json({ error: 'Internal server error', message: String(error) });
      }
    }
  });

  logger.info('✅ 区块链HTTP路由注册完成');
  logger.info('   - GET  /api/blockchain/status');
  logger.info('   - GET  /api/blockchain/stake');
  logger.info('   - POST /api/blockchain/stake');
  logger.info('   - POST /api/blockchain/rewards/claim');
  logger.info('   - GET  /api/blockchain/history');
  logger.info('   - GET  /api/blockchain/wallet/accounts');
  logger.info('   - POST /api/blockchain/wallet/import');
  logger.info('   - POST /api/blockchain/wallet/default');
  logger.info('   - GET  /api/blockchain/wallet/audit');
  logger.info('   - GET  /api/blockchain/explorer/block');
  logger.info('   - GET  /api/blockchain/explorer/tx');
  logger.info('   - GET  /api/blockchain/explorer/address');
  logger.info('   - POST /api/blockchain/assistant');
  logger.info('   - GET  /api/blockchain/pos/status');
  logger.info('   - GET  /api/blockchain/pos/topology');
  logger.info('   - GET  /api/blockchain/pos/validators');
  logger.info('   - GET  /blockchain');
  logger.info('   - GET  /blockchain/wallet');
  logger.info('   - GET  /blockchain/explorer');

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/blockchain',
    handler: async (_req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(renderBlockchainDashboard());
    }
  });

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/blockchain/wallet',
    handler: async (_req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(renderWalletPage());
    }
  });

  runtime.registerHttpRoute?.({
    method: 'GET',
    path: '/blockchain/explorer',
    handler: async (_req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(renderExplorerPage());
    }
  });
}

function renderBlockchainDashboard(): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>OpenClaw 区块链节点</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f4f1ea;
      --fg: #1d1b16;
      --muted: #6c6359;
      --accent: #b3511a;
      --card: #ffffff;
      --line: #e3d8ca;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "IBM Plex Sans", "Source Sans 3", sans-serif;
      color: var(--fg);
      background: radial-gradient(circle at 10% 20%, #f7ede0 0%, #f4f1ea 45%, #efe9dd 100%);
    }
    header {
      padding: 32px 20px 12px;
    }
    h1 {
      margin: 0 0 8px;
      font-weight: 600;
      letter-spacing: 0.04em;
    }
    .subtitle {
      color: var(--muted);
      font-size: 14px;
    }
    .grid {
      display: grid;
      gap: 16px;
      padding: 20px;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    }
    .card {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 16px;
      box-shadow: 0 12px 24px rgba(29, 27, 22, 0.08);
    }
    .card h2 {
      margin: 0 0 8px;
      font-size: 16px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      margin: 6px 0;
      font-size: 14px;
    }
    .muted { color: var(--muted); }
    .actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 12px;
    }
    button {
      border: 1px solid var(--accent);
      background: var(--accent);
      color: white;
      padding: 8px 12px;
      border-radius: 999px;
      cursor: pointer;
      font-size: 13px;
    }
    button.secondary {
      background: transparent;
      color: var(--accent);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th, td {
      padding: 6px 4px;
      border-bottom: 1px solid var(--line);
      text-align: left;
    }
    .token-bar {
      display: flex;
      gap: 8px;
      align-items: center;
      padding: 0 20px 20px;
    }
    input {
      flex: 1;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid var(--line);
      background: #fffaf2;
    }
  </style>
</head>
<body>
  <header>
    <h1>OpenClaw 区块链节点</h1>
    <div class="subtitle">状态面板 · 本地节点监控</div>
    <div class="subtitle"><a href="/blockchain/wallet">钱包</a> · <a href="/blockchain/explorer">浏览器</a></div>
  </header>

  <div class="token-bar">
    <input id="token" placeholder="X-Gateway-Token (如需)" />
    <button class="secondary" onclick="refreshAll()">刷新</button>
  </div>

  <section class="grid">
    <div class="card" id="node-card">
      <h2>节点状态</h2>
      <div class="row"><span class="muted">容器</span><span id="node-running">-</span></div>
      <div class="row"><span class="muted">健康</span><span id="node-health">-</span></div>
      <div class="row"><span class="muted">区块高度</span><span id="block-number">-</span></div>
      <div class="row"><span class="muted">链ID</span><span id="chain-id">-</span></div>
      <div class="row"><span class="muted">Gas价格</span><span id="gas-price">-</span></div>
      <div class="row"><span class="muted">连接节点</span><span id="peer-count">-</span></div>
    </div>

    <div class="card" id="stake-card">
      <h2>质押概览</h2>
      <div class="row"><span class="muted">钱包</span><span id="wallet-address">-</span></div>
      <div class="row"><span class="muted">已质押</span><span id="staked-balance">-</span></div>
      <div class="row"><span class="muted">待领取</span><span id="pending-rewards">-</span></div>
    </div>

    <div class="card">
      <h2>快捷操作</h2>
      <div class="actions">
        <button onclick="postStake()">质押 1 ETH</button>
        <button class="secondary" onclick="claimRewards()">领取奖励</button>
      </div>
      <div class="muted" style="margin-top:8px; font-size:12px;">操作需要Gateway Token</div>
    </div>

    <div class="card">
      <h2>历史记录</h2>
      <table>
        <thead>
          <tr>
            <th>时间</th>
            <th>类型</th>
            <th>数量</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody id="history"></tbody>
      </table>
    </div>
  </section>

  <script>
    function tokenHeader() {
      const token = document.getElementById('token').value.trim();
      return token ? { 'X-Gateway-Token': token } : {};
    }

    async function fetchJson(path, options = {}) {
      const headers = { ...(options.headers || {}), ...tokenHeader() };
      const res = await fetch(path, { ...options, headers });
      if (!res.ok) {
        throw new Error(await res.text());
      }
      return await res.json();
    }

    async function refreshAll() {
      try {
        const status = await fetchJson('/api/blockchain/status');
        document.getElementById('node-running').textContent = status.docker?.running ? '运行中' : '未运行';
        document.getElementById('node-health').textContent = status.docker?.health ?? '-';
        document.getElementById('block-number').textContent = status.blockchain?.blockNumber ?? '-';
        document.getElementById('chain-id').textContent = status.blockchain?.chainId ?? '-';
        document.getElementById('gas-price').textContent = status.blockchain?.gasPrice ? `${status.blockchain.gasPrice} gwei` : '-';
        document.getElementById('peer-count').textContent = status.blockchain?.peerCount ?? '-';

        const stake = await fetchJson('/api/blockchain/stake');
        document.getElementById('wallet-address').textContent = stake.walletAddress ?? '-';
        document.getElementById('staked-balance').textContent = `${stake.stakedBalance ?? '-'} ${stake.unit ?? ''}`;
        document.getElementById('pending-rewards').textContent = `${stake.pendingRewards ?? '-'} ${stake.unit ?? ''}`;

        const history = await fetchJson('/api/blockchain/history?limit=10');
        const tbody = document.getElementById('history');
        tbody.innerHTML = '';
        for (const record of history.records || []) {
          const row = document.createElement('tr');
          row.innerHTML = `<td>${record.createdAt}</td><td>${record.type}</td><td>${record.amount}</td><td>${record.status}</td>`;
          tbody.appendChild(row);
        }
      } catch (error) {
        console.error(error);
      }
    }

    async function postStake() {
      try {
        await fetchJson('/api/blockchain/stake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: '1' })
        });
        await refreshAll();
      } catch (error) {
        alert(`质押失败: ${error.message}`);
      }
    }

    async function claimRewards() {
      try {
        await fetchJson('/api/blockchain/rewards/claim', { method: 'POST' });
        await refreshAll();
      } catch (error) {
        alert(`领取失败: ${error.message}`);
      }
    }

    refreshAll();
  </script>
</body>
</html>`;
}

function renderWalletPage(): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>OpenClaw 钱包</title>
  <style>
    body { font-family: "IBM Plex Sans", "Source Sans 3", sans-serif; background: #f7f2e9; margin: 0; }
    header { padding: 24px; }
    .card { background: #fff; margin: 16px 24px; padding: 16px; border-radius: 12px; border: 1px solid #e3d8ca; }
    input { padding: 8px; margin-right: 8px; width: 240px; }
    button { padding: 8px 12px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 6px; border-bottom: 1px solid #eee; }
  </style>
</head>
<body>
  <header>
    <h1>OpenClaw 钱包</h1>
    <div><a href="/blockchain">返回仪表板</a></div>
  </header>
  <div class="card">
    <h3>导入账户</h3>
    <input id="name" placeholder="账户名称" />
    <input id="privateKey" placeholder="私钥" type="password" />
    <input id="token" placeholder="X-Gateway-Token" />
    <button onclick="importAccount()">导入</button>
  </div>
  <div class="card">
    <h3>账户列表</h3>
    <table>
      <thead><tr><th>默认</th><th>ID</th><th>名称</th><th>地址</th><th>操作</th></tr></thead>
      <tbody id="accounts"></tbody>
    </table>
  </div>
  <script>
    function headers() {
      const token = document.getElementById('token').value.trim();
      return token ? { 'X-Gateway-Token': token } : {};
    }
    async function refreshAccounts() {
      const res = await fetch('/api/blockchain/wallet/accounts', { headers: headers() });
      const data = await res.json();
      const tbody = document.getElementById('accounts');
      tbody.innerHTML = '';
      for (const account of data.accounts || []) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${account.isDefault ? '⭐' : ''}</td><td>${account.id}</td><td>${account.name}</td><td>${account.address}</td><td><button onclick="setDefault('${account.id}')">设为默认</button></td>`;
        tbody.appendChild(tr);
      }
    }
    async function importAccount() {
      const name = document.getElementById('name').value.trim();
      const privateKeyInput = document.getElementById('privateKey');
      const privateKey = privateKeyInput.value.trim();
      const res = await fetch('/api/blockchain/wallet/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers() },
        body: JSON.stringify({ name, privateKey })
      });
      if (!res.ok) {
        alert(await res.text());
        return;
      }
      privateKeyInput.value = '';
      await refreshAccounts();
    }
    async function setDefault(id) {
      const res = await fetch('/api/blockchain/wallet/default', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers() },
        body: JSON.stringify({ accountId: id })
      });
      if (!res.ok) {
        alert(await res.text());
        return;
      }
      await refreshAccounts();
    }
    refreshAccounts();
  </script>
</body>
</html>`;
}

function renderExplorerPage(): string {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>OpenClaw 区块链浏览器</title>
  <style>
    body { font-family: "IBM Plex Sans", "Source Sans 3", sans-serif; background: #f7f2e9; margin: 0; }
    header { padding: 24px; }
    .card { background: #fff; margin: 16px 24px; padding: 16px; border-radius: 12px; border: 1px solid #e3d8ca; }
    input { padding: 8px; margin-right: 8px; width: 260px; }
    button { padding: 8px 12px; }
    pre { white-space: pre-wrap; }
  </style>
</head>
<body>
  <header>
    <h1>OpenClaw 区块链浏览器</h1>
    <div><a href="/blockchain">返回仪表板</a></div>
  </header>
  <div class="card">
    <input id="blockNumber" placeholder="区块号" />
    <button onclick="queryBlock()">查询区块</button>
  </div>
  <div class="card">
    <input id="txHash" placeholder="交易Hash" />
    <button onclick="queryTx()">查询交易</button>
  </div>
  <div class="card">
    <input id="address" placeholder="地址" />
    <button onclick="queryAddress()">查询地址</button>
  </div>
  <div class="card">
    <pre id="result"></pre>
  </div>
  <script>
    async function queryBlock() {
      const number = document.getElementById('blockNumber').value.trim();
      const res = await fetch(`/api/blockchain/explorer/block?number=${encodeURIComponent(number)}`);
      document.getElementById('result').textContent = await res.text();
    }
    async function queryTx() {
      const hash = document.getElementById('txHash').value.trim();
      const res = await fetch(`/api/blockchain/explorer/tx?hash=${encodeURIComponent(hash)}`);
      document.getElementById('result').textContent = await res.text();
    }
    async function queryAddress() {
      const address = document.getElementById('address').value.trim();
      const res = await fetch(`/api/blockchain/explorer/address?address=${encodeURIComponent(address)}`);
      document.getElementById('result').textContent = await res.text();
    }
  </script>
</body>
</html>`;
}

function resolveActorId(req: { headers?: Record<string, string | string[] | undefined> }): string {
  const raw = req.headers?.['x-actor-id'];
  if (Array.isArray(raw)) {
    return raw[0] || 'gateway';
  }
  return raw || 'gateway';
}
