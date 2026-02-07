# Content Ops Gateway Agent Integration Plan

## Context
- 目标：将 Content Ops 作为专用 agent 接入 OpenClaw Gateway，使用 Gateway 的 LLM + 扩展工具能力（llm-task、memory、lobster 等）。
- 现状：Content Ops 作为插件独立运行，AI 草稿为本地拼接；未调用 Gateway/agent。

## Plan
1. 增加 Content Ops 的 AI 配置字段（enabled/agentId/model/provider/authProfileId/timeout/tasks）。
2. 为 Content Ops 添加 AI 执行器：通过 runEmbeddedPiAgent 以 `content-ops` agent 运行，允许工具，返回结构化 JSON。
3. 在 Content Ops 运行时注入 OpenClaw config，支持 agent workspace/dir 解析与 sessionKey 绑定。
4. 将 AI 流水线接入 createAiDraft（摘要/改写/标签/合规/发布文案/去重分类），并记录到 metadata.
5. 扩展 dashboard Config 页面展示 AI 设置（开关、agentId、模型、任务选择）。
6. 更新 plugin schema/uiHints 以支持 Gateway 配置与 UI 渲染。

## Validation
- Content Ops 仍可启动（未启用 AI 时行为不变）。
- 启用 AI 后，`/api/content/ai-draft` 返回 LLM 草稿文本。
- 保存配置能持久化 AI 设置。
