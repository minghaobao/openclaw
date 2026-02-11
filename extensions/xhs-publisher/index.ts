import type { OpenClawPluginApi } from 'openclaw/plugin-sdk'
import { parseConfig } from './src/config-schema'
import { registerXhsCommands } from './src/cli/commands'
import { createXhsAgentTools } from './src/tools/agent-tools'

export function activate(api: OpenClawPluginApi): void {
  // 解析配置
  const config = parseConfig((api.pluginConfig ?? {}) as Record<string, unknown>)

  // 如果插件被禁用，直接返回
  if (!config.enabled) {
    return
  }

  // 注册 CLI 命令
  api.registerCli(
    (ctx) => {
      registerXhsCommands(ctx.program, config)
    },
    { commands: ['xhs'] }
  )

  // 注册 Agent 工具
  const agentTools = createXhsAgentTools(config)
  for (const tool of agentTools) {
    api.registerTool(tool as any)
  }
}
