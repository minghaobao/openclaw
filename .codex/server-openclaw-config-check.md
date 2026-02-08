# 服务器 OpenClaw 配置检查报告 (159.198.44.136)

## 当前配置摘要

- **配置文件**: `/root/.openclaw/openclaw.json`
- **Gateway**: port 18789, mode=local, **bind=lan** (监听 0.0.0.0)
- **Auth**: token + controlUi.allowInsecureAuth + controlUi.dangerouslyDisableDeviceAuth
- **trustedProxies**: ["127.0.0.1"] ✓
- **session.mainKey**: 已显式设为 "main"（主会话 key 为 agent:main:main）
- **Nginx**: claw.bagua.my → proxy_pass http://127.0.0.1:18789，WebSocket 已配置 Upgrade/Connection
- **Main agent**: openai/gpt-4o，Auth 来自 OPENAI_API_KEY ✓

## 日志结论

- 外网 IP 58.8.113.13 在 **09:05:37** 已有一次成功连接：`webchat connected … remote=58.8.113.13 client=openclaw-control-ui webchat vdev`（部署 2026.1.29 后）。
- 之后成功连接多为 **remote=127.0.0.1**（经 Nginx 代理的 https://claw.bagua.my）。
- 未发现 chat.send 或 agent 相关错误；仅有 config.set 与 sessions.delete 的预期错误。

## 建议操作（仍无法对话时）

1. **统一用 https://claw.bagua.my 访问**
   - 在 Control UI 的「Gateway Access」中设置：
     - **WebSocket URL**: `wss://claw.bagua.my`
     - **Gateway Token**: （与 config 中 gateway.auth.token 一致）
     - **Default Session Key**: `agent:main:main`
   - 点击 Connect，再在 Chat 里发消息测试。

2. **若必须用直连 IP**
   - 浏览器**强制刷新**（Ctrl+Shift+R 或 Cmd+Shift+R），避免旧前端缓存导致 client id 仍被拒。
   - 直连时 WebSocket URL 为 `ws://159.198.44.136:18789`，当前服务端已接受 client id「openclaw-control-ui webchat vdev」。

3. **重启网关以应用 session 等配置**
   - 在服务器上执行：
     ```bash
     pkill -9 -f openclaw-gateway
     nohup openclaw gateway run --port 18789 --force >> /tmp/openclaw-gateway.log 2>&1 &
     ```

4. **排查「能连上但无回复」**
   - 在服务器上：`OPENCLAW_SHOW_SECRETS=0 openclaw models status` 确认 main agent 的 OpenAI 已配置。
   - 发一条消息后立刻查看：`tail -n 100 /tmp/openclaw-gateway.log`，看是否有 `chat.send`、`agent` 或其它错误行。

## 已做修改

- 在 `/root/.openclaw/openclaw.json` 中增加并确认 **session.mainKey: "main"**（主会话为 agent:main:main）。
