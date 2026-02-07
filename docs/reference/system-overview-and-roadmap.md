---
summary: "系统功能概览与下一阶段开发方向"
read_when:
  - 需要了解 OpenClaw 整体能力与架构
  - 规划或评审下一阶段开发任务
---

# 系统功能概览与下一阶段开发方向

本文档总结 OpenClaw（ClawdBot）的核心功能、架构要点，以及基于当前计划与工作流的下一阶段开发方向。

## 一、系统定位与核心能力

**OpenClaw** 是一款**个人 AI 助手**，运行在用户自有设备上，通过已有渠道（WhatsApp、Telegram、Slack、Discord、Google Chat、Signal、iMessage、Microsoft Teams、WebChat 等）与用户交互，并支持语音、Canvas 画布等能力。Gateway 是控制面，产品形态是助手本身。

### 1.1 核心亮点

- **本地优先 Gateway**：会话、渠道、工具与事件的单一控制面。
- **多渠道收件箱**：WhatsApp、Telegram、Slack、Discord、Google Chat、Signal、iMessage、BlueBubbles、Microsoft Teams、Matrix、Zalo、Zalo Personal、WebChat、macOS、iOS/Android。
- **多智能体路由**：按渠道/账号/对端路由到不同 agent（工作区 + 每 agent 会话）。
- **Voice Wake + Talk Mode**：macOS/iOS/Android 常驻语音（含 ElevenLabs）。
- **Live Canvas**：由 agent 驱动的可视化工作区（A2UI）。
- **工具与自动化**：浏览器、Canvas、节点、Cron、会话、Discord/Slack 动作等。
- **向导与技能**：`openclaw onboard` 向导 + 内置/托管/工作区技能。

### 1.2 架构概览

```
渠道（WhatsApp / Telegram / … / WebChat）
        │
        ▼
  ┌───────────────────────────────┐
  │            Gateway             │
  │       (单一控制面)              │
  │     ws://127.0.0.1:18789       │
  └──────────────┬────────────────┘
                 │
                 ├─ Pi agent (RPC)
                 ├─ CLI (openclaw …)
                 ├─ WebChat UI
                 ├─ macOS 应用
                 └─ iOS / Android 节点
```

- **源码**：`src/`（CLI 在 `src/cli`，命令在 `src/commands`，Web 提供方在 `src/provider-web.ts`，基础设施在 `src/infra`，媒体管道在 `src/media`）。
- **测试**：与源码同目录的 `*.test.ts`。
- **扩展/插件**：`extensions/*`（如 llm-task、voice-call、msteams、matrix、zalo 等）。
- **技能**：`skills/`（含 model-usage 等）。
- **文档**：`docs/`（Mintlify 托管于 docs.openclaw.ai）。

## 二、主要功能模块

### 2.1 核心平台

- **Gateway**：WS 控制面，会话、在线状态、配置、Cron、Webhook、Control UI、Canvas 宿主。
- **CLI**：gateway、agent、send、wizard、doctor 等。
- **Pi agent 运行时**：RPC 模式，工具流式、块流式。
- **会话模型**：`main` 直聊、群组隔离、激活模式、队列模式、回复目标；群组规则见 [Groups](/concepts/groups)（https://docs.openclaw.ai/concepts/groups）。
- **媒体管道**：图片/音频/视频、转录钩子、大小限制、临时文件生命周期。

### 2.2 渠道

- 内置：WhatsApp (Baileys)、Telegram (grammY)、Slack (Bolt)、Discord (discord.js)、Google Chat、Signal (signal-cli)、iMessage (imsg)、WebChat。
- 扩展：BlueBubbles、Microsoft Teams、Matrix、Zalo、Zalo Personal、Nextcloud Talk、Nostr、Twitch、Tlon、LINE、Mattermost 等。
- 群组路由、提及门控、回复标签、每渠道分块与路由。

### 2.3 应用与节点

- **macOS 应用**：菜单栏控制、Voice Wake/PTT、Talk Mode 叠加、WebChat、远程 Gateway 控制。
- **iOS/Android 节点**：Canvas、Voice Wake、Talk Mode、相机、录屏、配对。
- **macOS 节点模式**：system.run/notify + Canvas/相机暴露。

### 2.4 模型与回退

- **模型选择**：主模型（`agents.defaults.model.primary` 或 `agents.defaults.model`）→ 回退列表 `agents.defaults.model.fallbacks` → 提供商内 auth 轮换。
- **runWithModelFallback**：核心回退调度（`src/agents/model-fallback.ts`），被 CLI agent、auto-reply、cron 隔离 agent、llm-task、voice-call、llm-slug-generator 等复用。
- **runWithConfiguredFallback**（`src/agents/llm-fallback.ts`）：基于配置解析 modelRef/defaults，再调用 `runWithModelFallback`，供扩展与 hook 统一使用。

### 2.5 工具与自动化

- 浏览器控制、Canvas（A2UI）推送/重置/eval/快照。
- 节点：相机快照/剪辑、录屏、location.get、通知。
- Cron、唤醒、Webhook、Gmail Pub/Sub。
- 技能平台：内置、托管、工作区技能，安装门控与 UI。

### 2.6 运维与打包

- Control UI + WebChat 由 Gateway 直接提供。
- Tailscale Serve/Funnel 或 SSH 隧道，配合 token/密码认证。
- Nix 模式、Docker 安装、Doctor 迁移、日志。

## 三、当前开发状态（与本仓库相关）

- **本地优先 + API 兜底**：计划在扩展层统一“本地模型优先、API 兜底”，复用 `agents.defaults.model.*`，不新增配置键；以 llm-task 与 voice-call 为代表验证。
- **已做/进行中**：
  - 核心：`runWithModelFallback`、`runWithConfiguredFallback`（`src/agents/llm-fallback.ts`）、llm-slug-generator 走统一 fallback。
  - 扩展：llm-task、voice-call 通过 core-bridge/response-generator 接入模型解析与 runWithModelFallback；voice-call 入站拒绝时自动挂断。
  - 插件：msteams 大文件分片上传（Graph upload session）相关改动。
  - 技能：model-usage 的 Linux CLI 指引补充。
  - 测试：llm-task、voice-call、llm-slug-generator、graph-upload 等单测/覆盖。
- **上游同步**：`.agent/workflows/update_clawdbot.md` 描述从 upstream 拉取、rebase/merge、重建、macOS 应用验证与 Swift 6.2 兼容性等流程。

## 四、下一阶段开发方向

基于 `.codex/plan/local-first-llm-fallback.md` 与当前代码/测试状态，下一阶段重点如下。

### 4.1 本地优先 + API 兜底（收尾与巩固）

- **llm-task**：确认 runWithModelFallback 与 allowedModels 约束完整，单测全部通过。
- **voice-call**：确认 responseModel + defaults 解析与 fallback 行为一致，轻量单测覆盖 fallback 路径。
- **core hooks**：llm-fallback helper 与 llm-slug-generator 单测覆盖 fallback 调用。
- **验收**：`pnpm test -- --config vitest.extensions.config.ts` 通过；行为满足“本地模型优先、API 兜底”且无新增配置键。

### 4.2 插件与体验

- **voice-call**：inbound 拒绝时自动挂断，避免悬挂会话（已列在计划中，确认实现与测试）。
- **msteams**：大文件分片上传（Graph upload session）完成实现与测试。
- **skills**：model-usage 等技能的 Linux/CLI 指引与元数据完善。

### 4.3 质量与协作

- 保持 **Vitest** 单测/集成/E2E 与 **V8 覆盖率**（70% 线/分支/函数/语句）。
- 扩展改动后跑扩展测试集，必要时跑 `pnpm test:coverage`。
- 遵循仓库规范：commit 用 `scripts/committer`，不随意改版本号与发布流程。

### 4.4 可选后续方向（未写入当前计划）

- 将“本地优先 + API 兜底”模式推广到更多扩展或工具。
- 文档与向导中对 model fallback、allowedModels 的说明补充。
- 与上游同步后持续关注 Swift 6.2 / macOS 26 SDK 兼容性与 macOS 应用构建。

## 五、参考资源

- 仓库指南：`CLAUDE.md`、`AGENTS.md`。
- 计划与工作流：`.codex/plan/local-first-llm-fallback.md`、`.agent/workflows/update_clawdbot.md`。
- 文档入口：https://docs.openclaw.ai；概念与 CLI：[Models](https://docs.openclaw.ai/concepts/models)、[Model failover](https://docs.openclaw.ai/concepts/model-failover)、[Models CLI](https://docs.openclaw.ai/cli/models)。
- 测试：`docs/testing.md`；安装与入门：`docs/start/getting-started.md`。

---

**本文档 URL**：https://docs.openclaw.ai/reference/system-overview-and-roadmap
